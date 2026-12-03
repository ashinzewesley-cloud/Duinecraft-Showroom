import crypto from "node:crypto";
import { bindings, ensureSchema } from "./cf";

/**
 * Two-factor sign-in for the showroom admin.
 *
 * The password step only produces a challenge. A six-digit code is then sent to
 * the owner's email (Resend) or phone (Termii) and the session cookie is only
 * issued once that code is verified.
 *
 * Challenges and rate-limit counters live in D1: a Worker isolate can be
 * recycled at any moment, so in-memory state would lose a code mid-sign-in.
 */

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 45 * 1000;
const MAX_SENDS_PER_CHALLENGE = 6;

const PASSWORD_TRIES = 10;
const PASSWORD_WINDOW_MS = 10 * 60 * 1000;
const VERIFY_TRIES = 15;
const VERIFY_WINDOW_MS = 10 * 60 * 1000;

const SECRET = process.env.ADMIN_SECRET ?? "duinecraft-showroom-local-secret";
const DEV = process.env.NODE_ENV !== "production";

export type OtpChannel = "email" | "sms";

export type Challenge = {
  codeHash: string;
  expiresAt: number;
  attempts: number;
  sends: number;
  lastSentAt: number;
};

type ChallengeRow = {
  code_hash: string;
  expires_at: number;
  attempts: number;
  sends: number;
  last_sent_at: number;
};

type LimitRow = { count: number; reset_at: number };

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "local";
}

function secondsLeft(bucket: LimitRow | null): number {
  if (!bucket) return 0;
  const left = bucket.reset_at - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
}

async function limitRow(key: string): Promise<LimitRow | null> {
  const { DB } = await bindings();
  return DB.prepare("SELECT count, reset_at FROM limits WHERE key = ?1").bind(key).first<LimitRow>();
}

async function bump(key: string, windowMs: number): Promise<void> {
  await ensureSchema();
  const { DB } = await bindings();
  const now = Date.now();
  const existing = await limitRow(key);
  if (!existing || existing.reset_at <= now) {
    await DB.prepare(
      "INSERT INTO limits (key, count, reset_at) VALUES (?1, ?2, ?3) " +
        "ON CONFLICT(key) DO UPDATE SET count = excluded.count, reset_at = excluded.reset_at",
    )
      .bind(key, 1, now + windowMs)
      .run();
    return;
  }
  await DB.prepare("UPDATE limits SET count = count + 1 WHERE key = ?1").bind(key).run();
}

async function clearLimit(key: string): Promise<void> {
  const { DB } = await bindings();
  await DB.prepare("DELETE FROM limits WHERE key = ?1").bind(key).run();
}

async function readChallenge(id: string): Promise<Challenge | null> {
  const { DB } = await bindings();
  const row = await DB.prepare(
    "SELECT code_hash, expires_at, attempts, sends, last_sent_at FROM challenges WHERE id = ?1",
  )
    .bind(id)
    .first<ChallengeRow>();
  if (!row) return null;
  return {
    codeHash: row.code_hash,
    expiresAt: row.expires_at,
    attempts: row.attempts,
    sends: row.sends,
    lastSentAt: row.last_sent_at,
  };
}

async function saveChallenge(id: string, challenge: Challenge): Promise<void> {
  await ensureSchema();
  const { DB } = await bindings();
  await DB.prepare(
    "INSERT INTO challenges (id, code_hash, expires_at, attempts, sends, last_sent_at) " +
      "VALUES (?1, ?2, ?3, ?4, ?5, ?6) " +
      "ON CONFLICT(id) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, " +
      "attempts = excluded.attempts, sends = excluded.sends, last_sent_at = excluded.last_sent_at",
  )
    .bind(
      id,
      challenge.codeHash,
      challenge.expiresAt,
      challenge.attempts,
      challenge.sends,
      challenge.lastSentAt,
    )
    .run();
}

async function deleteChallenge(id: string): Promise<void> {
  const { DB } = await bindings();
  await DB.prepare("DELETE FROM challenges WHERE id = ?1").bind(id).run();
}

/* ------------------------------------------------------------ password */

export async function passwordRetryAfter(request: Request): Promise<number> {
  await ensureSchema();
  const bucket = await limitRow(`pw:${clientIp(request)}`);
  if (!bucket || bucket.count < PASSWORD_TRIES) return 0;
  return secondsLeft(bucket);
}

export async function registerPasswordFailure(request: Request): Promise<void> {
  await bump(`pw:${clientIp(request)}`, PASSWORD_WINDOW_MS);
}

export async function clearPasswordFailures(request: Request): Promise<void> {
  await clearLimit(`pw:${clientIp(request)}`);
}

/* ------------------------------------------------------------ delivery */

export type DeliveryConfig = {
  channel: OtpChannel | null;
  email: string;
  phone: string;
  fromEmail: string;
  senderId: string;
  apiKey: string;
  configured: boolean;
  devFallback: boolean;
};

export function deliveryConfig(): DeliveryConfig {
  const email = process.env.ADMIN_OTP_EMAIL ?? "ashinzew@gmail.com";
  const phone = process.env.ADMIN_OTP_PHONE ?? "2348124708250";
  const fromEmail = process.env.OTP_FROM_EMAIL ?? "Duinecraft Showroom <onboarding@resend.dev>";
  const senderId = process.env.TERMII_SENDER_ID ?? "Duinecrft";
  const emailKey = process.env.RESEND_API_KEY ?? "";
  const smsKey = process.env.TERMII_API_KEY ?? "";
  const hasEmail = Boolean(emailKey);
  const hasSms = Boolean(smsKey);
  const preference = (process.env.ADMIN_OTP_CHANNEL ?? "auto").toLowerCase();

  let channel: OtpChannel | null = null;
  if (preference === "email") channel = hasEmail ? "email" : null;
  else if (preference === "sms") channel = hasSms ? "sms" : null;
  else channel = hasEmail ? "email" : hasSms ? "sms" : null;

  return {
    channel,
    email,
    phone,
    fromEmail,
    senderId,
    apiKey: channel === "sms" ? smsKey : emailKey,
    configured: Boolean(channel),
    devFallback: !channel && DEV,
  };
}

export function maskTarget(config: DeliveryConfig): string {
  if (config.channel === "sms") {
    const digits = config.phone.replace(/[^\d+]/g, "");
    return `••• ${digits.slice(-4)}`;
  }
  const [name, domain] = config.email.split("@");
  if (!domain) return config.email;
  return `${(name ?? "").slice(0, 2)}•••@${domain}`;
}

export function twoFactorStatus() {
  const config = deliveryConfig();
  return {
    configured: config.configured,
    devFallback: config.devFallback,
    channel: config.channel,
    target: maskTarget(config),
  };
}

function codeHash(id: string, code: string): string {
  return crypto.createHmac("sha256", SECRET).update(`${id}:${code}`).digest("hex");
}

function newCode(): string {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

function randomId(): string {
  return crypto.randomBytes(18).toString("base64url");
}

function codeEmail(code: string): string {
  return [
    "Duinecraft Showroom security",
    "",
    `Your sign-in code is ${code}.`,
    "",
    "It expires in 10 minutes and can be used once.",
    "If you did not try to sign in, change the admin password straight away.",
  ].join("\n");
}

async function sendEmail(config: DeliveryConfig, code: string): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.fromEmail,
      to: [config.email],
      subject: `Duinecraft Showroom sign-in code: ${code}`,
      text: codeEmail(code),
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Email provider rejected the message (${response.status}). ${detail.slice(0, 160)}`);
  }
}

async function sendSms(config: DeliveryConfig, code: string): Promise<void> {
  const response = await fetch("https://api.ng.termii.com/api/sms/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to: config.phone,
      from: config.senderId,
      sms: `Duinecraft Showroom code: ${code}. Expires in 10 minutes. Do not share it.`,
      type: "plain",
      channel: "generic",
      api_key: config.apiKey,
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`SMS provider rejected the message (${response.status}). ${detail.slice(0, 160)}`);
  }
}

function deliver(config: DeliveryConfig, code: string): Promise<void> {
  return config.channel === "sms" ? sendSms(config, code) : sendEmail(config, code);
}

/**
 * Stores a fresh code on the challenge and ships it. Returns an error message
 * when delivery failed, or null on success (including console-only dev mode).
 */
async function issueCode(
  config: DeliveryConfig,
  id: string,
  challenge: Challenge,
  code: string,
): Promise<string | null> {
  challenge.codeHash = codeHash(id, code);
  challenge.expiresAt = Date.now() + CODE_TTL_MS;
  challenge.attempts = 0;
  challenge.lastSentAt = Date.now();
  await saveChallenge(id, challenge);

  if (!config.configured) {
    console.warn(`\n[auth] Two-factor is in development mode. Sign-in code: ${code}\n`);
    return null;
  }

  try {
    await deliver(config, code);
    return null;
  } catch (error) {
    console.error("[auth] Could not deliver the sign-in code.", error);
    return "The sign-in code could not be delivered. Please try again shortly.";
  }
}

/* ------------------------------------------------------------ challenge */

export type StartResult =
  | {
      ok: true;
      challengeId: string;
      channel: OtpChannel | null;
      target: string;
      devCode?: string;
    }
  | { ok: false; status: number; error: string };

export async function startChallenge(): Promise<StartResult> {
  const config = deliveryConfig();
  if (!config.configured && !config.devFallback) {
    return {
      ok: false,
      status: 503,
      error:
        "Two-factor delivery is not configured. Set RESEND_API_KEY (email) or TERMII_API_KEY (SMS) on the server.",
    };
  }

  await ensureSchema();
  await pruneChallenges();

  const id = randomId();
  const code = newCode();
  const challenge: Challenge = {
    codeHash: "",
    expiresAt: 0,
    attempts: 0,
    sends: 1,
    lastSentAt: Date.now(),
  };

  const failure = await issueCode(config, id, challenge, code);
  if (failure) {
    await deleteChallenge(id);
    return { ok: false, status: 502, error: failure };
  }

  return {
    ok: true,
    challengeId: id,
    channel: config.channel,
    target: maskTarget(config),
    ...(config.configured ? {} : { devCode: code }),
  };
}

export async function resendChallenge(challengeId: string): Promise<StartResult> {
  await ensureSchema();

  const challenge = await readChallenge(challengeId);
  if (!challenge) {
    return { ok: false, status: 410, error: "That sign-in attempt expired. Start again." };
  }
  if (challenge.expiresAt <= Date.now()) {
    await deleteChallenge(challengeId);
    return { ok: false, status: 410, error: "That code expired. Start again." };
  }
  if (challenge.sends >= MAX_SENDS_PER_CHALLENGE) {
    return { ok: false, status: 429, error: "Too many codes requested. Start again or wait a while." };
  }
  const waitMs = RESEND_COOLDOWN_MS - (Date.now() - challenge.lastSentAt);
  if (waitMs > 0) {
    return {
      ok: false,
      status: 429,
      error: `Please wait ${Math.ceil(waitMs / 1000)}s before requesting another code.`,
    };
  }

  const config = deliveryConfig();
  const code = newCode();
  challenge.sends += 1;

  const failure = await issueCode(config, challengeId, challenge, code);
  if (failure) return { ok: false, status: 502, error: failure };

  return {
    ok: true,
    challengeId,
    channel: config.channel,
    target: maskTarget(config),
    ...(config.configured ? {} : { devCode: code }),
  };
}

export async function verifyChallenge(
  request: Request,
  challengeId: string,
  code: string,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  await ensureSchema();

  const throttleKey = `verify:${clientIp(request)}`;
  const throttled = await limitRow(throttleKey);
  if (throttled && throttled.count >= VERIFY_TRIES) {
    return {
      ok: false,
      status: 429,
      error: `Too many attempts. Try again in ${secondsLeft(throttled)}s.`,
    };
  }
  await bump(throttleKey, VERIFY_WINDOW_MS);

  const challenge = await readChallenge(challengeId);
  if (!challenge) {
    return { ok: false, status: 410, error: "That sign-in attempt expired. Start again." };
  }
  if (challenge.expiresAt <= Date.now()) {
    await deleteChallenge(challengeId);
    return { ok: false, status: 410, error: "That code expired. Start again." };
  }
  if (challenge.attempts >= MAX_ATTEMPTS) {
    await deleteChallenge(challengeId);
    return { ok: false, status: 429, error: "Too many wrong codes. Start again." };
  }

  const cleaned = code.replace(/\D/g, "");
  if (cleaned.length !== 6) {
    return { ok: false, status: 400, error: "Enter the six-digit code." };
  }

  const expected = Buffer.from(challenge.codeHash, "hex");
  const given = Buffer.from(codeHash(challengeId, cleaned), "hex");
  const matches = expected.length === given.length && crypto.timingSafeEqual(expected, given);

  if (!matches) {
    challenge.attempts += 1;
    const left = MAX_ATTEMPTS - challenge.attempts;
    if (left <= 0) {
      await deleteChallenge(challengeId);
      return { ok: false, status: 429, error: "Too many wrong codes. Start again." };
    }
    await saveChallenge(challengeId, challenge);
    return {
      ok: false,
      status: 401,
      error: `That code is not right. ${left} ${left === 1 ? "try" : "tries"} left.`,
    };
  }

  await deleteChallenge(challengeId);
  await clearLimit(throttleKey);
  return { ok: true };
}

/** Housekeeping so expired challenges and counters cannot accumulate. */
async function pruneChallenges(): Promise<void> {
  const { DB } = await bindings();
  const now = Date.now();
  await DB.batch([
    DB.prepare("DELETE FROM challenges WHERE expires_at + 60000 < ?1").bind(now),
    DB.prepare("DELETE FROM limits WHERE reset_at < ?1").bind(now),
  ]);
}

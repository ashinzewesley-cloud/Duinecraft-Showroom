import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "duinecraft_admin";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "showroom2026";
const SECRET = process.env.ADMIN_SECRET ?? "duinecraft-showroom-local-secret";
const MAX_AGE_SECONDS = 60 * 60 * 8;

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export function createSessionToken(): string {
  const expires = Date.now() + MAX_AGE_SECONDS * 1000;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${expires}.${nonce}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [expires, nonce, signature] = token.split(".");
  if (!expires || !nonce || !signature) return false;
  const expected = sign(`${expires}.${nonce}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  const expiry = Number(expires);
  return Number.isFinite(expiry) && expiry > Date.now();
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  path: "/",
  maxAge: MAX_AGE_SECONDS,
  secure: process.env.NODE_ENV === "production",
};

export function checkPassword(password: string): boolean {
  // Hash both sides so the comparison is constant time and its length cannot
  // reveal how long the real password is.
  const a = crypto.createHmac("sha256", SECRET).update(password).digest();
  const b = crypto.createHmac("sha256", SECRET).update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

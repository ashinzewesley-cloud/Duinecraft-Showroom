"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Brand from "@/components/Brand";
import { IconArrow, IconKey, IconShield } from "@/components/Icons";

type Delivery = {
  channel: string | null;
  target: string;
  configured: boolean;
  devFallback: boolean;
};

type Challenge = {
  id: string;
  target: string;
  devCode?: string;
};

const RESEND_SECONDS = 45;

export default function LoginForm({ delivery }: { delivery: Delivery }) {
  const router = useRouter();
  const codeRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"password" | "code">("password");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");

    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
      challengeId?: string;
      target?: string;
      devCode?: string;
    };
    setLoading(false);

    if (!response.ok || !data.challengeId) {
      setError(data.error ?? "Unable to start sign in.");
      return;
    }

    setChallenge({
      id: data.challengeId,
      target: data.target ?? "your phone",
      devCode: data.devCode,
    });
    setCode("");
    setStep("code");
    setCooldown(RESEND_SECONDS);
    setNotice(
      data.devCode
        ? "No delivery provider is set, so your development code is below."
        : `A six-digit code was sent to ${data.target ?? "your contact"}.`,
    );
  }

  async function submitCode(event: React.FormEvent) {
    event.preventDefault();
    if (!challenge) return;
    setLoading(true);
    setError("");

    const response = await fetch("/api/login/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId: challenge.id, code }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to verify that code.");
      if (response.status === 410) {
        setStep("password");
        setChallenge(null);
      }
      return;
    }

    setNotice("Verified — opening the admin panel.");
    router.push("/studio");
    router.refresh();
  }

  async function resend() {
    if (!challenge || cooldown > 0) return;
    setLoading(true);
    setError("");
    const response = await fetch("/api/login/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId: challenge.id }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; devCode?: string };
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Could not send another code.");
      return;
    }
    setCode("");
    setChallenge((current) => (current ? { ...current, devCode: data.devCode } : current));
    setCooldown(RESEND_SECONDS);
    setNotice("A new code is on its way.");
  }

  const contact =
    delivery.channel === "sms" ? `text message to ${delivery.target}` : `email to ${delivery.target}`;
  const consoleOnly = Boolean(challenge?.devCode);
  const unavailable = !delivery.configured && !delivery.devFallback;

  return (
    <div className="login-wrap">
      <div className="login-card">
        <Brand />
        {step === "password" ? (
          <>
            <h1>Admin sign in</h1>
            <p>Manage products, prices, imagery and the showroom theme.</p>

            <div className="auth-note" style={{ marginBottom: 18 }}>
              <IconShield size={15} />
              {unavailable
                ? "Two-factor protection is on, but this server has no email or SMS provider yet, so sign-in is disabled."
                : `Two-factor protection is on — after your password a one-time code is sent by ${contact}.`}
            </div>

            <form onSubmit={submitPassword} className="auth-step">
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter admin password"
                  autoFocus
                  autoComplete="current-password"
                />
              </div>
              {error ? <div className="alert error">{error}</div> : null}
              <button
                className="btn btn-primary btn-block"
                type="submit"
                disabled={loading || unavailable}
              >
                {loading ? "Checking…" : "Continue"} <IconArrow />
              </button>
            </form>

            {!delivery.configured && delivery.devFallback ? (
              <p className="auth-note" style={{ marginTop: 16 }}>
                Development mode: no SMS or email provider is set, so the code appears on screen and
                in the server log. Add <code>RESEND_API_KEY</code> or <code>TERMII_API_KEY</code> to
                send it to your phone.
              </p>
            ) : null}
          </>
        ) : (
          <>
            <h1>Enter your code</h1>
            <p>
              {consoleOnly ? (
                <>No delivery provider is configured, so your code is shown below. It expires in ten minutes.</>
              ) : (
                <>
                  We sent a six-digit code to <strong>{challenge?.target}</strong>. It expires in ten
                  minutes.
                </>
              )}
            </p>

            <form onSubmit={submitCode} className="auth-step">
              <div className="field">
                <label htmlFor="otp">One-time code</label>
                <input
                  id="otp"
                  ref={codeRef}
                  className="input otp-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  aria-describedby="otp-hint"
                />
                <span className="hint" id="otp-hint">
                  Paste the code from the message. Wrong codes are limited to five tries.
                </span>
              </div>

              {challenge?.devCode ? (
                <div className="dev-code" aria-live="polite">
                  {challenge.devCode}
                  <small>development only</small>
                </div>
              ) : null}

              {error ? <div className="alert error">{error}</div> : null}
              {notice && !error ? <div className="alert ok">{notice}</div> : null}

              <button
                className="btn btn-primary btn-block"
                type="submit"
                disabled={loading || code.length !== 6}
              >
                {loading ? "Verifying…" : "Verify & open admin"}
              </button>

              <div className="otp-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setStep("password");
                    setChallenge(null);
                    setCode("");
                    setError("");
                    setNotice("");
                  }}
                >
                  Use a different password
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={resend}
                  disabled={loading || cooldown > 0}
                >
                  <IconKey size={14} />{" "}
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Send a new code"}
                </button>
              </div>
            </form>
          </>
        )}

        <p className="auth-foot">
          Protected area. Sessions expire after eight hours and every code can be used once.
        </p>
      </div>
    </div>
  );
}

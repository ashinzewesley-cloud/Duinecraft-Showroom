import { NextResponse } from "next/server";
import { checkPassword } from "@/lib/auth";
import { readJson } from "@/lib/api";
import {
  clearPasswordFailures,
  passwordRetryAfter,
  registerPasswordFailure,
  startChallenge,
} from "@/lib/otp";

export async function POST(request: Request) {
  const wait = await passwordRetryAfter(request);
  if (wait > 0) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${wait}s.` },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  const body = await readJson(request);

  if (!checkPassword(String(body.password ?? ""))) {
    await registerPasswordFailure(request);
    return NextResponse.json({ error: "That password is not correct." }, { status: 401 });
  }

  await clearPasswordFailures(request);

  const challenge = await startChallenge();
  if (!challenge.ok) {
    return NextResponse.json({ error: challenge.error }, { status: challenge.status });
  }

  return NextResponse.json({
    ok: true,
    step: "verify",
    challengeId: challenge.challengeId,
    channel: challenge.channel,
    target: challenge.target,
    devCode: challenge.devCode,
  });
}

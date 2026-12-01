import { NextResponse } from "next/server";
import { readJson } from "@/lib/api";
import { resendChallenge } from "@/lib/otp";

export async function POST(request: Request) {
  const body = await readJson(request);
  const challengeId = String(body.challengeId ?? "");

  if (!challengeId) {
    return NextResponse.json({ error: "Start the sign-in again." }, { status: 400 });
  }

  const result = await resendChallenge(challengeId);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    channel: result.channel,
    target: result.target,
    devCode: result.devCode,
  });
}

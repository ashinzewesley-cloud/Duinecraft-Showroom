import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/auth";
import { readJson } from "@/lib/api";
import { verifyChallenge } from "@/lib/otp";

export async function POST(request: Request) {
  const body = await readJson(request);

  const challengeId = String(body.challengeId ?? "");
  if (!challengeId) {
    return NextResponse.json({ error: "Start the sign-in again." }, { status: 400 });
  }

  const result = await verifyChallenge(request, challengeId, String(body.code ?? ""));
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, createSessionToken(), sessionCookieOptions);
  return response;
}

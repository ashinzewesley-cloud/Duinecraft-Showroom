import { NextResponse } from "next/server";
import { isAuthenticated } from "./auth";

/** JSON body as an object, or {} for an empty, malformed or `null` body. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

export async function requireAdmin(): Promise<NextResponse | null> {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorised. Please sign in again." }, { status: 401 });
  }
  return null;
}


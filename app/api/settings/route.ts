import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { getSettings, saveSettings } from "@/lib/db";
import type { Settings } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ settings: await getSettings() });
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const body = (await request.json().catch(() => null)) as Partial<Settings> | null;
  if (!body) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const saved = await saveSettings(body);
  return NextResponse.json({ settings: saved });
}

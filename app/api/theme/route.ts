import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { getTheme, saveTheme } from "@/lib/db";
import { themePresets } from "@/lib/themes";
import type { ThemeState } from "@/lib/types";

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const body = (await request.json().catch(() => null)) as Partial<ThemeState> | null;
  if (!body) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const current = await getTheme();

  if (body.active !== undefined) {
    if (!themePresets.some((preset) => preset.id === body.active)) {
      return NextResponse.json({ error: "Unknown theme preset." }, { status: 400 });
    }
    current.active = body.active;
  }

  if (body.overrides !== undefined) {
    current.overrides = body.overrides;
  }

  const saved = await saveTheme(current);
  return NextResponse.json({ theme: saved });
}

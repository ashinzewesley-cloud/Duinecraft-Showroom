import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { UPLOADS_DIR } from "@/lib/db";

const ALLOWED = ["jpg", "jpeg", "png", "webp", "avif", "gif"];
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No image was received." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image files are supported." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Images must be smaller than 8MB." }, { status: 400 });
  }

  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
  if (!ALLOWED.includes(ext)) {
    return NextResponse.json({ error: "Use a JPG, PNG, WEBP, AVIF or GIF image." }, { status: 400 });
  }

  const base = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "product";

  const filename = `${Date.now()}-${base}.${ext}`;
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `/uploads/${filename}` });
}

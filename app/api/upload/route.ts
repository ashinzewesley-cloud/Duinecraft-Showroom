import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { bindings } from "@/lib/cf";

const ALLOWED = ["jpg", "jpeg", "png", "webp", "avif", "gif"];
const MAX_BYTES = 8 * 1024 * 1024;

/**
 * Stores an admin-uploaded image in R2 and returns the URL the product form
 * should save. `/uploads/[name]` serves it back.
 */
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

  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "product";

  const filename = `${Date.now()}-${base}.${ext}`;
  const bytes = await file.arrayBuffer();

  const { FILES } = await bindings();
  await FILES.put(`uploads/${filename}`, bytes, {
    httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
  });

  return NextResponse.json({ url: `/uploads/${filename}` });
}

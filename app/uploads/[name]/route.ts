import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { UPLOADS_DIR } from "@/lib/db";

/**
 * Serves admin-uploaded images.
 *
 * `next start` only exposes files that existed in public/ at boot, so a route
 * is needed for anything uploaded while the server is running — and it lets the
 * upload folder live on a mounted disk in production.
 */

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

const SAFE_NAME = /^[a-z0-9][a-z0-9._-]*$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;

  // No slashes, no leading dot: keeps the read inside UPLOADS_DIR.
  const type = SAFE_NAME.test(name) ? TYPES[name.split(".").pop()!.toLowerCase()] : undefined;
  if (!type) return new NextResponse("Not found", { status: 404 });

  try {
    const image = await fs.readFile(path.join(UPLOADS_DIR, name));
    return new NextResponse(new Uint8Array(image), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(image.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}

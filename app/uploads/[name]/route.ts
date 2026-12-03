import { NextResponse } from "next/server";
import { bindings } from "@/lib/cf";

/**
 * Serves admin-uploaded images from R2.
 *
 * Uploads cannot live in public/ on Workers: the asset bundle is read-only and
 * is replaced on every deploy, so the images are kept in the R2 bucket.
 */

export const dynamic = "force-dynamic";

// No slashes and no leading dot, so a name can only ever address one object.
const SAFE_NAME = /^[a-z0-9][a-z0-9._-]*$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;

  if (!SAFE_NAME.test(name)) return new NextResponse("Not found", { status: 404 });

  const { FILES } = await bindings();
  const image = await FILES.get(`uploads/${name}`);
  if (!image) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(image.body, {
    headers: {
      "Content-Type": image.httpMetadata?.contentType ?? "application/octet-stream",
      "Content-Length": String(image.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

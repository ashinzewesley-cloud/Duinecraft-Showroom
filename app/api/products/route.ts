import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { getProducts, saveProduct } from "@/lib/db";
import type { Product } from "@/lib/types";

export async function GET() {
  const guard = await requireAdmin();
  if (guard) return guard;
  return NextResponse.json({ products: await getProducts() });
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const body = (await request.json().catch(() => null)) as Partial<Product> | null;
  if (!body) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  if (!String(body.name ?? "").trim()) {
    return NextResponse.json({ error: "A product name is required." }, { status: 400 });
  }

  const saved = await saveProduct(body);
  return NextResponse.json({ product: saved });
}

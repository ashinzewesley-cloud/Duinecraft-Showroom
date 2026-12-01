import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { deleteProduct, getProducts, saveProduct } from "@/lib/db";

type Params = Promise<{ id: string }>;

export async function PATCH(request: Request, { params }: { params: Params }) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const { id } = await params;
  const patch = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!patch) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const existing = (await getProducts()).find((p) => p.id === id);
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const saved = await saveProduct({ ...existing, ...patch, id });
  return NextResponse.json({ product: saved });
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const { id } = await params;
  await deleteProduct(id);
  return NextResponse.json({ ok: true });
}

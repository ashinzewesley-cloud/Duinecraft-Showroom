import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getProducts } from "@/lib/db";
import { sortCategories } from "@/lib/site";
import { IconExternal } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function EditProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.id === id);

  if (!product) notFound();

  const categories = sortCategories([...new Set(products.map((p) => p.category))]);

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1>{product.name}</h1>
          <p>Editing “{product.slug}”</p>
        </div>
        <Link
          className="btn btn-outline btn-sm"
          href={`/products/${product.slug}`}
          target="_blank"
        >
          View on site <IconExternal />
        </Link>
      </div>
      <div className="admin-container">
        <ProductForm product={product} categories={categories} />
      </div>
    </>
  );
}

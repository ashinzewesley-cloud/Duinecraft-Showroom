import ProductForm from "@/components/admin/ProductForm";
import { getProducts } from "@/lib/db";
import { sortCategories } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const products = await getProducts();
  const categories = sortCategories([...new Set(products.map((p) => p.category))]);

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1>Add product</h1>
          <p>Create a new listing for the showroom.</p>
        </div>
      </div>
      <div className="admin-container">
        <ProductForm categories={categories} />
      </div>
    </>
  );
}

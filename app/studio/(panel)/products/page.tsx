import Link from "next/link";
import ProductsTable from "@/components/admin/ProductsTable";
import { getProducts, getSettings } from "@/lib/db";
import { IconPlus } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1>Products</h1>
          <p>Update prices, imagery, stock and visibility. Changes are saved instantly.</p>
        </div>
        <Link className="btn btn-primary btn-sm" href="/studio/products/new">
          <IconPlus /> Add product
        </Link>
      </div>

      <div className="admin-container">
        <ProductsTable initialProducts={products} currency={settings.currency} />
      </div>
    </>
  );
}

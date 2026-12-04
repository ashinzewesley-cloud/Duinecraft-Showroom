import Link from "next/link";
import type { Metadata } from "next";
import { getSettings, getVisibleProducts } from "@/lib/db";
import { sortCategories } from "@/lib/site";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The showroom",
  description:
    "Browse laptops, all-in-one desktops and monitors at Duinecraft Showroom, with prices in naira.",
};

type SearchParams = Promise<{ category?: string; brand?: string; q?: string }>;

function buildHref(
  category: string | undefined,
  brand: string | undefined,
  q: string | undefined,
) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (brand) params.set("brand", brand);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { category, brand, q } = await searchParams;
  const [products, settings] = await Promise.all([getVisibleProducts(), getSettings()]);

  const pool = brand ? products.filter((p) => p.brand === brand) : products;
  const categories = sortCategories([...new Set(pool.map((p) => p.category))]);
  const term = (q ?? "").trim().toLowerCase();

  let filtered = pool;
  if (category) filtered = filtered.filter((p) => p.category === category);
  if (term) {
    filtered = filtered.filter((p) =>
      [p.name, p.brand, p.category, p.summary, ...p.specs]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }

  const heading =
    brand && category
      ? `${brand} ${category.toLowerCase()}`
      : brand ?? category ?? (term ? "Search results" : "The showroom");

  return (
    <>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">Duinecraft Showroom</span>
          <h1>{heading}</h1>
          <p>
            {brand ? `Every ${brand} product below` : "Every product below"} is available in the
            showroom, with warranty and setup support included.
          </p>
        </div>
      </section>

      <div className="container">
        <div className="filter-bar">
          <Link
            className={`chip ${!category ? "is-active" : ""}`}
            href={buildHref(undefined, brand, q)}
          >
            All <span className="count">{pool.length}</span>
          </Link>
          {categories.map((cat) => {
            const count = pool.filter((p) => p.category === cat).length;
            return (
              <Link
                key={cat}
                className={`chip ${category === cat ? "is-active" : ""}`}
                href={buildHref(cat, brand, q)}
              >
                {cat} <span className="count">{count}</span>
              </Link>
            );
          })}

          <form className="search-form" action="/products" method="get">
            {category ? <input type="hidden" name="category" value={category} /> : null}
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Search products…"
              aria-label="Search products"
            />
            <button className="btn btn-outline btn-sm" type="submit">
              Search
            </button>
          </form>
        </div>

        <div className="result-line">
          <span>
            Showing {filtered.length} of {pool.length} {brand ? `${brand} ` : ""}products
            {term ? ` for “${q}”` : ""}
          </span>
          {category || brand || term ? <Link href="/products">Clear filters</Link> : null}
        </div>

        {filtered.length ? (
          <div className="product-grid" style={{ marginBottom: 80 }}>
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} currency={settings.currency} />
            ))}
          </div>
        ) : (
          <div className="empty" style={{ marginBottom: 80 }}>
            <h3>Nothing matched that search</h3>
            <p>Try a different keyword, or browse the full showroom.</p>
            <Link className="btn btn-outline btn-sm" href="/products" style={{ marginTop: 18 }}>
              View all products
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

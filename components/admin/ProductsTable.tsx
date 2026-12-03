"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";

const STOCK_LABEL: Record<Product["stock"], string> = {
  "in-stock": "In stock",
  preorder: "Pre-order",
  "out-of-stock": "Sold out",
};

export default function ProductsTable({
  initialProducts,
  currency,
}: {
  initialProducts: Product[];
  currency: string;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  // Keep the table in step with fresh server data after any save or refresh.
  useEffect(() => {
    setRows(initialProducts);
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((p) =>
      [p.name, p.brand, p.category, p.slug].join(" ").toLowerCase().includes(term),
    );
  }, [rows, query]);

  async function remove(id: string, name: string) {
    if (!window.confirm(`Delete “${name}”? This cannot be undone.`)) return;
    const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setStatus("Could not delete that product.");
      return;
    }
    setRows((current) => current.filter((p) => p.id !== id));
    setStatus("Product deleted.");
    router.refresh();
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h2>Catalogue ({rows.length})</h2>
          <p>Type a price and press Save — or open a product for the full editor.</p>
        </div>
        <div className="search-form">
          <input
            className="input"
            style={{ width: 240 }}
            placeholder="Search products…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search products"
          />
        </div>
      </div>

      {status ? (
        <div style={{ padding: "12px 22px" }}>
          <div className="alert ok">{status}</div>
        </div>
      ) : null}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <Row
                key={product.id}
                product={product}
                currency={currency}
                onSaved={(updated) =>
                  setRows((current) => current.map((p) => (p.id === updated.id ? updated : p)))
                }
                onDelete={() => remove(product.id, product.name)}
              />
            ))}
            {!filtered.length ? (
              <tr>
                <td colSpan={5} style={{ color: "var(--muted)", padding: 28 }}>
                  No products match “{query}”.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Row({
  product,
  currency,
  onSaved,
  onDelete,
}: {
  product: Product;
  currency: string;
  onSaved: (product: Product) => void;
  onDelete: () => void;
}) {
  const [price, setPrice] = useState(String(product.price));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dirty = Number(price) !== product.price;

  useEffect(() => {
    setPrice(String(product.price));
  }, [product.price]);

  async function save() {
    const value = Number(price);
    if (!Number.isFinite(value) || value < 0) return;
    setSaving(true);
    setError("");
    const response = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: value }),
    });
    setSaving(false);
    if (!response.ok) {
      setError("Not saved");
      return;
    }
    const data = (await response.json()) as { product: Product };
    onSaved(data.product);
  }

  return (
    <tr>
      <td>
        <div className="row-product">
          <span className="thumb" style={{ background: product.tint }}>
            {product.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image} alt="" />
            ) : (
              product.brand.slice(0, 2)
            )}
          </span>
          <span>
            <span className="row-name">{product.name}</span>
            <span className="row-sub">
              {product.brand} · {product.badge || "no badge"}
              {product.hidden ? " · hidden" : ""}
            </span>
          </span>
        </div>
      </td>
      <td>{product.category}</td>
      <td>
        <div className="price-edit">
          <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>{currency}</span>
          <input
            className="input"
            style={{ width: 92, padding: "6px 9px" }}
            type="number"
            min={0}
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            aria-label={`Price for ${product.name}`}
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!dirty || saving}
            onClick={save}
            title={`Currently ${formatPrice(product.price, currency)}`}
          >
            {saving ? "…" : "Save"}
          </button>
          {error ? <span className="save-error">{error}</span> : null}
        </div>
      </td>
      <td>
        <span className={product.featured ? "tag accent" : "tag"}>
          {product.hidden ? "Hidden" : STOCK_LABEL[product.stock]}
        </span>
      </td>
      <td>
        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
          <Link className="btn btn-outline btn-sm" href={`/studio/products/${product.id}`}>
            Edit
          </Link>
          <button type="button" className="btn btn-outline btn-sm" onClick={onDelete}>
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

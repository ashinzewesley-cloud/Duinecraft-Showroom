"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { IconUpload } from "@/components/Icons";

type FormState = {
  id: string;
  slug: string;
  name: string;
  order: string;
  brand: string;
  category: string;
  price: string;
  compareAt: string;
  image: string;
  tint: string;
  summary: string;
  description: string;
  specs: string;
  badge: string;
  stock: Product["stock"];
  featured: boolean;
  hidden: boolean;
};

function toForm(product?: Product): FormState {
  return {
    id: product?.id ?? "",
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    order: product ? String(product.order) : "",
    brand: product?.brand ?? "",
    category: product?.category ?? "Laptops",
    price: product ? String(product.price) : "",
    compareAt: product?.compareAt ? String(product.compareAt) : "",
    image: product?.image ?? "",
    tint: product?.tint ?? "#22d3ee",
    summary: product?.summary ?? "",
    description: product?.description ?? "",
    specs: (product?.specs ?? []).join("\n"),
    badge: product?.badge ?? "",
    stock: product?.stock ?? "in-stock",
    featured: product?.featured ?? false,
    hidden: product?.hidden ?? false,
  };
}

export default function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: string[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(() => toForm(product));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function upload(file: File) {
    setUploading(true);
    setError("");
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body });
    setUploading(false);
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Upload failed.");
      return;
    }
    const data = (await response.json()) as { url: string };
    set("image", data.url);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Give the product a name first.");
      return;
    }
    setSaving(true);
    setError("");

    const payload = {
      ...(form.id ? { id: form.id } : {}),
      slug: form.slug.trim(),
      ...(form.order.trim() ? { order: Number(form.order) } : {}),
      name: form.name,
      brand: form.brand,
      category: form.category,
      price: Number(form.price) || 0,
      compareAt: form.compareAt.trim() ? Number(form.compareAt) : null,
      image: form.image,
      tint: form.tint,
      summary: form.summary,
      description: form.description,
      specs: form.specs
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      badge: form.badge,
      stock: form.stock,
      featured: form.featured,
      hidden: form.hidden,
    };

    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);

    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Could not save the product.");
      return;
    }

    router.push("/studio/products");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="admin-container" style={{ padding: 0 }}>
      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Details</h2>
            <p>Name, category, price and stock status.</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="form-grid">
            <div className="field span-2">
              <label htmlFor="name">Product name</label>
              <input
                id="name"
                className="input"
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                placeholder="MacBook Pro 14&quot; (M4 Pro)"
              />
            </div>

            <div className="field span-2">
              <label htmlFor="slug">Web address</label>
              <input
                id="slug"
                className="input"
                value={form.slug}
                onChange={(event) => set("slug", event.target.value)}
                placeholder="macbook-pro-14-m4-pro"
              />
              <span className="hint">
                Used in the link /products/… — leave blank to build it from the name.
              </span>
            </div>

            <div className="field">
              <label htmlFor="brand">Brand</label>
              <input
                id="brand"
                className="input"
                value={form.brand}
                onChange={(event) => set("brand", event.target.value)}
                placeholder="Apple"
              />
            </div>

            <div className="field">
              <label htmlFor="category">Category</label>
              <input
                id="category"
                className="input"
                list="category-options"
                value={form.category}
                onChange={(event) => set("category", event.target.value)}
                placeholder="Laptops"
              />
              <datalist id="category-options">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>

            <div className="field">
              <label htmlFor="price">Price</label>
              <input
                id="price"
                className="input"
                type="number"
                min={0}
                step="0.01"
                value={form.price}
                onChange={(event) => set("price", event.target.value)}
                placeholder="2450"
              />
            </div>

            <div className="field">
              <label htmlFor="compareAt">Compare-at price (optional)</label>
              <input
                id="compareAt"
                className="input"
                type="number"
                min={0}
                step="0.01"
                value={form.compareAt}
                onChange={(event) => set("compareAt", event.target.value)}
                placeholder="2699"
              />
              <span className="hint">Shows a struck-through original price.</span>
            </div>

            <div className="field">
              <label htmlFor="stock">Stock status</label>
              <select
                id="stock"
                className="select"
                value={form.stock}
                onChange={(event) => set("stock", event.target.value as Product["stock"])}
              >
                <option value="in-stock">In stock</option>
                <option value="preorder">Pre-order</option>
                <option value="out-of-stock">Sold out</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="badge">Badge (optional)</label>
              <input
                id="badge"
                className="input"
                value={form.badge}
                onChange={(event) => set("badge", event.target.value)}
                placeholder="New arrival"
              />
            </div>

            <div className="field">
              <label htmlFor="order">Display order</label>
              <input
                id="order"
                className="input"
                type="number"
                min={1}
                step={1}
                value={form.order}
                onChange={(event) => set("order", event.target.value)}
                placeholder="1"
              />
              <span className="hint">Lower numbers appear first in the showroom.</span>
            </div>

            <div className="field span-2">
              <label htmlFor="summary">Short summary</label>
              <textarea
                id="summary"
                className="textarea"
                style={{ minHeight: 74 }}
                value={form.summary}
                onChange={(event) => set("summary", event.target.value)}
                placeholder="One line that sells it."
              />
            </div>

            <div className="field span-2">
              <label htmlFor="description">Full description</label>
              <textarea
                id="description"
                className="textarea"
                value={form.description}
                onChange={(event) => set("description", event.target.value)}
                placeholder="A paragraph or two for the product page."
              />
            </div>

            <div className="field span-2">
              <label htmlFor="specs">Specifications (one per line)</label>
              <textarea
                id="specs"
                className="textarea"
                value={form.specs}
                onChange={(event) => set("specs", event.target.value)}
                placeholder={"Apple M4 Pro · 14-core CPU\n24GB unified memory\n1TB SSD"}
              />
            </div>

            <div className="field">
              <label className="checkline" htmlFor="featured">
                <input
                  id="featured"
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => set("featured", event.target.checked)}
                />
                Featured on homepage
              </label>
            </div>

            <div className="field">
              <label className="checkline" htmlFor="hidden">
                <input
                  id="hidden"
                  type="checkbox"
                  checked={form.hidden}
                  onChange={(event) => set("hidden", event.target.checked)}
                />
                Hide from storefront
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Image</h2>
            <p>Upload a photo, or leave empty to use a branded tile.</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="image-picker">
            <div className="image-preview" style={{ background: form.tint }}>
              {form.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.image} alt="Product preview" />
              ) : (
                <span style={{ color: "#fff", padding: 12, textAlign: "center" }}>
                  Branded tile ({form.tint})
                </span>
              )}
            </div>
            <div className="inputs">
              <div className="field">
                <label htmlFor="image">Image URL</label>
                <input
                  id="image"
                  className="input"
                  value={form.image}
                  onChange={(event) => set("image", event.target.value)}
                  placeholder="/images/laptop-pro.jpg or https://…"
                />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) upload(file);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                >
                  <IconUpload /> {uploading ? "Uploading…" : "Upload image"}
                </button>
                {form.image ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => set("image", "")}
                  >
                    Remove image
                  </button>
                ) : null}
              </div>
              <div className="field">
                <label htmlFor="tint">Tile / accent colour</label>
                <div className="color-field">
                  <input
                    id="tint"
                    type="color"
                    value={form.tint}
                    onChange={(event) => set("tint", event.target.value)}
                  />
                  <span>
                    <label htmlFor="tint">Accent</label>
                    <code>{form.tint}</code>
                  </span>
                </div>
                <span className="hint">
                  Used for software tiles and thumbnails when there is no photo.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {error ? <div className="alert error">{error}</div> : null}

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : product ? "Save changes" : "Create product"}
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => router.push("/studio/products")}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

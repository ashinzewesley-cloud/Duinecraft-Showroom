import type { Product, Stock } from "../types";

/** The three things this showroom actually stocks, taken from the price list. */
export type Category = "Laptops" | "Desktops" | "Monitors";

export type Draft = {
  /** Model name as printed on the price list, including the part number when the model repeats. */
  name: string;
  brand: string;
  category: Category;
  price: number;
  summary: string;
  specs: string[];
  description?: string;
  stock?: Stock;
  badge?: string;
  featured?: boolean;
  tint?: string;
  slug?: string;
  /** Path under `public/`, e.g. `/images/products/hp-omen-16.jpg`. Empty shows the tinted tile. */
  image?: string;
};

/**
 * The December 2026 price list quotes trade prices. The showroom sells at a
 * 30% markup, rounded to the nearest thousand naira so nothing ends in odd kobo.
 */
export const MARKUP = 1.3;

export function retail(listedPrice: number): number {
  return Math.round((listedPrice * MARKUP) / 1000) * 1000;
}

const BRAND_TINT: Record<string, string> = {
  HP: "#22d3ee",
  Dell: "#60a5fa",
  Lenovo: "#a78bfa",
  MSI: "#f472b6",
  Apple: "#94a3b8",
  Hisense: "#3ddc84",
  Samsung: "#fbbf24",
  LG: "#ff5a3c",
};

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "product"
  );
}

/**
 * Builds a catalogue entry. `order` is filled in from the array position in
 * `lib/catalogue/index.ts`, so the list keeps the price list's running order.
 */
export function product(draft: Draft): Omit<Product, "order"> {
  const slug = slugify(draft.slug ?? draft.name);
  return {
    id: `p-${slug}`,
    slug,
    name: draft.name,
    brand: draft.brand,
    category: draft.category,
    price: draft.price,
    compareAt: null,
    image: draft.image ?? "",
    tint: draft.tint ?? BRAND_TINT[draft.brand] ?? "#22d3ee",
    summary: draft.summary,
    description:
      draft.description ??
      `${draft.summary} Available now at the Duinecraft Showroom in Computer Village, Ikeja.`,
    specs: draft.specs,
    badge: draft.badge ?? "",
    stock: draft.stock ?? "in-stock",
    featured: Boolean(draft.featured),
    hidden: false,
  };
}

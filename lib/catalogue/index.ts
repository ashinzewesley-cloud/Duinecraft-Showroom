import type { Product } from "../types";
import { dell } from "./dell";
import { hp } from "./hp";
import { lenovo } from "./lenovo";
import { others } from "./others";
import { PRODUCT_IMAGES } from "./images";

/**
 * Bump this whenever the price list is refreshed. `lib/db.ts` compares it with
 * the value stored in D1 and replaces the catalogue when they differ, so a
 * deploy carries the new stock to the live showroom.
 */
export const CATALOGUE_VERSION = "2026-12-02";

const groups = [hp, dell, lenovo, others];

/** The whole catalogue in price-list order, with unique slugs. */
export const seedProducts: Product[] = (() => {
  const seen = new Set<string>();
  const list: Product[] = [];

  for (const item of groups.flat()) {
    let slug = item.slug;
    let suffix = 2;
    while (seen.has(slug)) {
      slug = `${item.slug}-${suffix}`;
      suffix += 1;
    }
    seen.add(slug);
    list.push({
      ...item,
      id: `p-${slug}`,
      slug,
      image: PRODUCT_IMAGES[slug] ?? item.image,
      order: list.length + 1,
    });
  }

  return list;
})();

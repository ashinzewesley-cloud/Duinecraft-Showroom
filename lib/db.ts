import { promises as fs } from "fs";
import path from "path";
import type { Product, Settings, ThemeState } from "./types";
import { defaultSettings, seedProducts } from "./seed";
import { defaultThemeState, resolveTheme } from "./themes";

export const DATA_DIR = process.env.DUINECRAFT_DATA_DIR ?? path.join(process.cwd(), "data");

export const UPLOADS_DIR =
  process.env.DUINECRAFT_UPLOADS_DIR ?? path.join(process.cwd(), "public", "uploads");

const files = {
  products: "products.json",
  settings: "settings.json",
  theme: "theme.json",
} as const;

async function readJson<T>(file: string, fallback: T): Promise<T> {
  const target = path.join(DATA_DIR, file);
  try {
    const raw = await fs.readFile(target, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    // A half-written or corrupt file should never silently wipe edits made in
    // the admin panel, so try the last good snapshot before re-seeding.
    try {
      const backup = await fs.readFile(path.join(DATA_DIR, `${file}.bak`), "utf8");
      const recovered = JSON.parse(backup) as T;
      await writeJson(file, recovered);
      return recovered;
    } catch {
      await writeJson(file, fallback);
      return fallback;
    }
  }
}

async function writeJsonNow(file: string, value: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const target = path.join(DATA_DIR, file);
  const backup = path.join(DATA_DIR, `${file}.bak`);
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  try {
    await fs.copyFile(target, backup);
  } catch {
    // First write: there is nothing to back up yet.
  }
  await fs.rename(tmp, target);
}

// Serialise writes so two saves in quick succession cannot interleave.
let writeChain: Promise<unknown> = Promise.resolve();

function writeJson(file: string, value: unknown): Promise<void> {
  const run = writeChain.then(
    () => writeJsonNow(file, value),
    () => writeJsonNow(file, value),
  );
  writeChain = run.catch(() => undefined);
  return run;
}

function normaliseProduct(p: Partial<Product>, index = 0): Product {
  const name = (p.name ?? "Untitled product").trim();
  const slugBase =
    (p.slug?.trim() || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `product-${index + 1}`;
  return {
    id: p.id ?? `p-${Date.now()}-${index}`,
    slug: slugBase,
    name,
    brand: p.brand ?? "",
    category: p.category ?? "Peripherals",
    price: Number.isFinite(Number(p.price)) ? Number(p.price) : 0,
    compareAt:
      p.compareAt === null || p.compareAt === undefined || p.compareAt === ("" as unknown)
        ? null
        : Number(p.compareAt),
    image: p.image ?? "",
    tint: p.tint ?? "#22d3ee",
    summary: p.summary ?? "",
    description: p.description ?? "",
    specs: Array.isArray(p.specs) ? p.specs.filter(Boolean) : [],
    badge: p.badge ?? "",
    stock: p.stock ?? "in-stock",
    featured: Boolean(p.featured),
    hidden: Boolean(p.hidden),
    order: Number.isFinite(Number(p.order)) ? Number(p.order) : index + 1,
  };
}

export async function getProducts(): Promise<Product[]> {
  const list = await readJson<Product[]>(files.products, seedProducts);
  return list.map((p, i) => normaliseProduct(p, i)).sort((a, b) => a.order - b.order);
}

export async function getVisibleProducts(): Promise<Product[]> {
  return (await getProducts()).filter((p) => !p.hidden);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return (await getVisibleProducts()).find((p) => p.slug === slug);
}

export async function saveProduct(input: Partial<Product>): Promise<Product> {
  const all = await getProducts();
  const existingIndex = all.findIndex((p) => p.id === input.id);
  const nextOrder = all.reduce((max, p) => Math.max(max, p.order), 0) + 1;
  const candidate = normaliseProduct(
    { ...input, order: input.order ?? (existingIndex >= 0 ? all[existingIndex].order : nextOrder) },
    existingIndex,
  );

  // Keep slugs unique so product pages stay addressable.
  if (all.some((p) => p.slug === candidate.slug && p.id !== candidate.id)) {
    candidate.slug = `${candidate.slug}-${Date.now().toString().slice(-4)}`;
  }

  if (existingIndex >= 0) all[existingIndex] = candidate;
  else all.push(candidate);

  await writeJson(files.products, all);
  return candidate;
}

export async function deleteProduct(id: string): Promise<void> {
  const all = await getProducts();
  await writeJson(
    files.products,
    all.filter((p) => p.id !== id),
  );
}

export async function getSettings(): Promise<Settings> {
  const saved = await readJson<Partial<Settings>>(files.settings, defaultSettings);
  return { ...defaultSettings, ...saved };
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await writeJson(files.settings, next);
  return next;
}

export async function getTheme(): Promise<ThemeState> {
  const saved = await readJson<Partial<ThemeState>>(files.theme, defaultThemeState);
  return {
    active: saved.active ?? defaultThemeState.active,
    overrides: saved.overrides ?? {},
  };
}

export async function saveTheme(patch: Partial<ThemeState>): Promise<ThemeState> {
  const next = { ...(await getTheme()), ...patch };
  await writeJson(files.theme, next);
  return next;
}

export async function getStorefrontTheme() {
  const state = await getTheme();
  return { state, vars: resolveTheme(state) };
}

export { formatPrice } from "./format";

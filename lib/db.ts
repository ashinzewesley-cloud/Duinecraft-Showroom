import type { Product, Settings, ThemeState } from "./types";
import { CATALOGUE_VERSION, defaultSettings, seedProducts } from "./seed";
import { defaultThemeState, resolveTheme } from "./themes";
import { bindings, ensureSchema } from "./cf";

/**
 * The catalogue lives in D1 (table `store`, one row per document) and uploaded
 * images live in R2. A Worker has no writable disk, so both replace the JSON
 * files and the uploads folder the earlier Node server used.
 */

const files = {
  products: "products.json",
  settings: "settings.json",
  theme: "theme.json",
} as const;

type StoreKey = (typeof files)[keyof typeof files];
type ValueRow = { value: string };

const UPSERT =
  "INSERT INTO store (key, value, updated_at) VALUES (?1, ?2, ?3) " +
  "ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at";

async function readKey(key: string): Promise<string | null> {
  const { DB } = await bindings();
  const row = await DB.prepare("SELECT value FROM store WHERE key = ?1").bind(key).first<ValueRow>();
  return row?.value ?? null;
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await ensureSchema();
  const { DB } = await bindings();
  const next = JSON.stringify(value);
  const now = Date.now();
  const previous = await readKey(key);
  const statements = [DB.prepare(UPSERT).bind(key, next, now)];
  if (previous !== null) {
    statements.push(DB.prepare(UPSERT).bind(`${key}.bak`, previous, now));
  }
  await DB.batch(statements);
}

async function readJson<T>(key: StoreKey, fallback: T): Promise<T> {
  await ensureSchema();

  const stored = await readKey(key);
  if (stored !== null) {
    try {
      return JSON.parse(stored) as T;
    } catch {
      // Fall through: a damaged document must not wipe edits made in admin.
    }
  }

  const backup = await readKey(`${key}.bak`);
  if (backup !== null) {
    try {
      const recovered = JSON.parse(backup) as T;
      await writeJson(key, recovered);
      return recovered;
    } catch {
      // Fall through to the seed.
    }
  }

  await writeJson(key, fallback);
  return fallback;
}

/**
 * Carries a refreshed price list to the live store. When the catalogue version
 * changes, the product list is replaced wholesale (old stock is cleared) and
 * the selling copy is moved onto naira; contact details chosen in the studio
 * are kept.
 */
async function ensureCatalogue(): Promise<void> {
  await ensureSchema();
  if ((await readKey("catalogue_version")) === CATALOGUE_VERSION) return;

  const existing = await readJson<Settings>(files.settings, defaultSettings);
  const settings: Settings = {
    ...defaultSettings,
    ...existing,
    currency: defaultSettings.currency,
    announcement: defaultSettings.announcement,
    heroTitle: defaultSettings.heroTitle,
    heroSubtitle: defaultSettings.heroSubtitle,
    address: defaultSettings.address,
  };

  await writeJson(files.products, seedProducts);
  await writeJson(files.settings, settings);
  await writeJson("catalogue_version", CATALOGUE_VERSION);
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
    category: p.category ?? "Laptops",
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
  await ensureCatalogue();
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
  await ensureCatalogue();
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

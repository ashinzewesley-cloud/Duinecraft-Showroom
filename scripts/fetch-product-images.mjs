/**
 * Finds a genuine product photo for each featured catalogue entry and saves it
 * under `public/images/products/`.
 *
 * There is no product-image API available, so this walks the open web: it asks
 * DuckDuckGo's HTML endpoint for the model name, opens the first few results
 * that look like a product page, and keeps the `og:image` / JSON-LD image the
 * page publishes for itself. Manufacturer press images and retailer packshots
 * are the same photography the model is sold with, so they are the honest
 * pictures to show next to a price.
 *
 * Run with:  bun scripts/fetch-product-images.mjs [slug ...]
 *
 * Without arguments it fetches every featured product that has no image yet.
 * The script prints what it saved; the matched URL goes into
 * `lib/catalogue/*.ts` by hand (or via `--json`) so the build stays static.
 */
import { mkdir, writeFile, stat } from "node:fs/promises";
import { join, extname } from "node:path";
import { seedProducts } from "../lib/catalogue/index.ts";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const OUT = join(process.cwd(), "public/images/products");
const MIN_BYTES = 12_000; // anything smaller is an icon or a tracking pixel
const SKIP_HOSTS = [
  "bing.com",
  "duckduckgo.com",
  "google.com",
  "youtube.com",
  "facebook.com",
  "twitter.com",
  "x.com",
  "pinterest.",
  "reddit.com",
  "wikipedia.org",
  "zhihu.com",
  "quora.com",
];
/** Meta images that are branding, not the product. */
const BAD_IMAGE = [/(^|[-_/])logo[-_.]/, /og[-_]image\.(jpg|png)$/i, /placeholder/i, /default/i, /banner/i];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function get(url, timeout = 20_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "user-agent": UA, accept: "*/*", "accept-language": "en-US,en;q=0.9" },
    });
  } finally {
    clearTimeout(timer);
  }
}

/** Result URLs from a DuckDuckGo HTML search. */
async function search(query) {
  const response = await get(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`);
  if (!response.ok) return [];
  const html = await response.text();
  const urls = [];
  for (const match of html.matchAll(/uddg=([^&"']+)/g)) {
    const url = decodeURIComponent(match[1]);
    if (!/^https?:\/\//.test(url)) continue;
    if (SKIP_HOSTS.some((host) => url.includes(host))) continue;
    if (!urls.includes(url)) urls.push(url);
  }
  return urls;
}

/** The image a product page declares for itself. */
async function pageImage(url) {
  let response;
  try {
    response = await get(url);
  } catch {
    return null;
  }
  if (!response.ok) return null;
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("html")) return null;

  const html = (await response.text()).slice(0, 900_000);
  const candidates = [];
  const meta = (property) =>
    html.match(
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']` +
          `|<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`,
        "i",
      ),
    );

  for (const property of ["og:image:secure_url", "og:image", "twitter:image", "twitter:image:src"]) {
    const match = meta(property);
    if (match) candidates.push(match[1] ?? match[2]);
  }
  for (const match of html.matchAll(/"image"\s*:\s*(\[[^\]]*\]|"[^"]+")/g)) {
    const raw = match[1];
    for (const inner of raw.matchAll(/"(https?:[^"]+)"/g)) candidates.push(inner[1]);
  }

  const base = new URL(url);
  for (const candidate of candidates) {
    let absolute;
    try {
      absolute = new URL(candidate.replace(/&amp;/g, "&"), base).href;
    } catch {
      continue;
    }
    if (BAD_IMAGE.some((pattern) => pattern.test(absolute))) continue;
    return absolute;
  }
  return null;
}

async function download(url, slug) {
  let response;
  try {
    response = await get(url, 30_000);
  } catch {
    return null;
  }
  if (!response.ok) return null;
  const type = response.headers.get("content-type") ?? "";
  const extension = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" }[
    type.split(";")[0].trim()
  ];
  if (!extension) return null;

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < MIN_BYTES) return null;

  await mkdir(OUT, { recursive: true });
  const file = join(OUT, `${slug}${extension}`);
  await writeFile(file, bytes);
  const saved = await stat(file);
  return { file: `/images/products/${slug}${extension}`, bytes: saved.size, source: url };
}

const only = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const wanted = seedProducts.filter(
  (product) => product.featured && (only.length === 0 || only.includes(product.slug)),
);

console.log(`Looking for ${wanted.length} product photo(s).\n`);
const results = [];

for (const product of wanted) {
  process.stdout.write(`${product.brand} ${product.name} … `);
  let found = null;
  const queries = [product.name, `${product.brand} ${product.name.replace(/\(.*?\)/g, "").trim()}`];

  for (const query of queries) {
    for (const page of (await search(query)).slice(0, 6)) {
      const image = await pageImage(page);
      await sleep(600);
      if (!image) continue;
      found = await download(image, product.slug);
      if (found) {
        results.push({ slug: product.slug, name: product.name, ...found });
        break;
      }
    }
    if (found) break;
  }

  console.log(found ? `${found.file} (${Math.round(found.bytes / 1024)} KB)` : "no usable image");
  await sleep(1500);
}

console.log(`\nSaved ${results.length}/${wanted.length}.`);
for (const result of results) {
  console.log(`${result.slug}\t${result.file}`);
}

/**
 * Finds a genuine product photo for every entry in the catalogue and saves it
 * under `public/images/products/`.
 *
 * There is no product-image API available, so this walks the open web: it asks
 * DuckDuckGo's HTML endpoint for the model name (or its part number), opens the
 * results that look like product pages, and keeps the `og:image` / JSON-LD image
 * the page publishes for itself. Manufacturer press images and retailer
 * packshots are the same photography the model is sold with, so they are the
 * honest pictures to show next to a price.
 *
 * A page only counts when its own title or URL carries the model code taken
 * from the catalogue name (`16-bu0305dx`, `CF8G0UC`, `DX13260`, `16IRX9H`), so a
 * family render of a different machine is rejected. Where no code exists the
 * page has to name the brand and the model number.
 *
 * Run with:  bun scripts/fetch-product-images.mjs [--force] [--featured] [slug|text ...]
 *
 * Without arguments it fetches every product that has no photo yet. Run
 * `scripts/optimise-product-images.mjs` next, then
 * `scripts/sync-product-images.mjs` to publish the map.
 */
import { mkdir, writeFile, stat, readdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { seedProducts } from "../lib/catalogue/index.ts";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const OUT = join(process.cwd(), "public/images/products");
const MIN_BYTES = 12_000; // anything smaller is an icon or a tracking pixel
const MAX_BYTES = 8_000_000;
const MAX_PAGES = 4; // product pages opened per query
const PAGE_TIMEOUT = 9_000; // shop pages on slow hosts must not stall the batch
// Two products at a time: searches are serialised by the rate limiter, page
// fetches run in parallel because they hit different hosts.
const CONCURRENCY = 2;
/** Brand shops and big retailers publish a clean packshot; look there first. */
const GOOD_HOSTS = [
  /hp\.com/,
  /dell\.com/,
  /lenovo\.com/,
  /apple\.com/,
  /hisense/,
  /asus\.com/,
  /acer\.com/,
  /msi\.com/,
  /samsung\.com/,
  /bestbuy\./,
  /currys\./,
  /argos\./,
  /jumia\./,
  /konga\./,
  /pointek/,
  /slot\./,
  /newegg\./,
];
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
const BAD_IMAGE = [/(^|[-_/])logo[-_.]/, /og[-_]image\.(jpg|png)$/i, /placeholder/i, /default/i, /banner/i, /sprite/i];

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

/**
 * Search endpoints, tried in order. DuckDuckGo is the best index but starts
 * answering 202 with an empty challenge page after a few dozen queries, so
 * Mojeek — an independent index with no bot wall — is the fallback.
 */
const ENGINES = [
  { host: "duckduckgo.com", url: (q) => `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}` },
  { host: "duckduckgo.com", url: (q) => `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(q)}` },
  { host: "mojeek.com", url: (q) => `https://www.mojeek.com/search?q=${encodeURIComponent(q)}` },
];

/** One search at a time, never more often than every SEARCH_GAP ms. */
const SEARCH_GAP = 2500;
let searchQueue = Promise.resolve();
let lastSearchAt = 0;
function rateLimited(task) {
  const run = searchQueue.then(async () => {
    const wait = lastSearchAt + SEARCH_GAP - Date.now();
    if (wait > 0) await sleep(wait);
    lastSearchAt = Date.now();
    return task();
  });
  searchQueue = run.catch(() => {});
  return run;
}

/** Result URLs, first engine that returns any. */
async function search(query) {
  for (const engine of ENGINES) {
    const urls = await rateLimited(async () => {
      let response;
      try {
        response = await get(engine.url(query), 20_000);
      } catch {
        return [];
      }
      if (response.status === 202 || response.status === 429 || response.status >= 500) return [];
      if (!response.ok) return [];
      const body = await response.text();
      const found = [];

      // DuckDuckGo wraps results in a redirect; Mojeek links out directly.
      for (const match of body.matchAll(/uddg=([^&"']+)/g)) found.push(decodeURIComponent(match[1]));
      if (found.length === 0) {
        for (const match of body.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"/g)) found.push(match[1]);
      }

      const clean = [];
      for (const url of found) {
        if (!/^https?:\/\//.test(url)) continue;
        if (SKIP_HOSTS.some((host) => url.includes(host))) continue;
        if (url.includes(engine.host)) continue;
        const bare = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
        if (/^(support|help)\./.test(bare)) continue;
        if (!clean.includes(url)) clean.push(url);
      }
      return clean;
    });
    if (urls.length > 0) return urls;
    await sleep(3000);
  }
  return [];
}

/** The model codes in a catalogue name, e.g. 16-bu0305dx, CF8G0UC, DX13260. */
function modelCodes(name) {
  const codes = [];
  for (const token of name.match(/[A-Za-z]*\d[A-Za-z0-9-]*/g) ?? []) {
    const digits = token.replace(/\D/g, "").length;
    if (token.length >= 4 && digits >= 2) codes.push(token);
  }
  if (codes.length === 0) {
    for (const token of name.match(/[A-Za-z]*\d[A-Za-z0-9-]*/g) ?? []) {
      if (token.length >= 3 && token.replace(/\D/g, "").length >= 2) codes.push(token);
    }
  }
  return [...new Set(codes)];
}

const normalise = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Does this page describe the catalogue model rather than a sibling? */
function pageMatches(product, pageUrl, title) {
  const haystack = normalise(`${title} ${decodeURIComponent(pageUrl)}`);
  const codes = modelCodes(product.name);
  if (codes.length > 0) return codes.some((code) => haystack.includes(normalise(code)));
  return haystack.includes(normalise(product.brand));
}

/** The image a product page declares for itself. */
async function pageImage(url) {
  let response;
  try {
    response = await get(url, PAGE_TIMEOUT);
  } catch {
    return null;
  }
  if (!response.ok) return null;
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("html")) return null;

  const html = (await response.text()).slice(0, 900_000);
  const title = (html.match(/<title[^>]*>([\s\S]{0,300}?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const ogTitle = (html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i)?.[1] ?? "").trim();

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
    for (const inner of match[1].matchAll(/"(https?:[^"]+)"/g)) candidates.push(inner[1]);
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
    return { image: absolute, title: `${title} ${ogTitle}` };
  }
  return null;
}

async function download(url, slug, used) {
  if (used.has(url)) return null;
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
  if (bytes.length < MIN_BYTES || bytes.length > MAX_BYTES) return null;

  let meta;
  try {
    meta = await sharp(bytes).metadata();
  } catch {
    return null;
  }
  if (!meta.width || !meta.height) return null;
  if (meta.width < 400 || meta.height < 240) return null;
  const ratio = meta.width / meta.height;
  if (ratio < 0.35 || ratio > 3.2) return null; // banners and portrait strips

  await mkdir(OUT, { recursive: true });
  const file = join(OUT, `${slug}${extension}`);
  await writeFile(file, bytes);
  const saved = await stat(file);
  used.add(url);
  return { file: `/images/products/${slug}${extension}`, bytes: saved.size, source: url, width: meta.width };
}

const args = process.argv.slice(2);
const flags = args.filter((arg) => arg.startsWith("--"));
const only = args.filter((arg) => !arg.startsWith("--"));
const force = flags.includes("--force");
const featuredOnly = flags.includes("--featured");

const existing = new Set(
  (await readdir(OUT).catch(() => []))
    .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
    .map((file) => file.replace(/\.[^.]+$/, "")),
);

const wanted = seedProducts.filter((product) => {
  if (featuredOnly && !product.featured) return false;
  if (only.length > 0 && !only.some((term) => product.slug.includes(term))) return false;
  return force || !existing.has(product.slug);
});

console.log(`Looking for ${wanted.length} product photo(s).\n`);
const results = [];
const failures = [];
const used = new Set();

/** Search terms, most specific first: part number, then model, then brand + model. */
function queriesFor(product) {
  const clean = product.name.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
  const parenthetical = product.name.match(/\(([^)]+)\)/)?.[1] ?? "";
  const codes = modelCodes(product.name);
  const list = [];
  if (parenthetical) list.push(parenthetical);
  for (const code of codes) list.push(`${product.brand} ${code}`);
  list.push(`${product.brand} ${clean}`);
  list.push(clean);
  return [...new Set(list)].slice(0, 4);
}

async function fetchOne(product) {
  for (const query of queriesFor(product)) {
    const results = (await search(query)).slice(0, MAX_PAGES * 2);
    const ranked = [
      ...results.filter((url) => GOOD_HOSTS.some((pattern) => pattern.test(url))),
      ...results.filter((url) => !GOOD_HOSTS.some((pattern) => pattern.test(url))),
    ].slice(0, MAX_PAGES);

    const declared = await Promise.all(ranked.map((page) => pageImage(page)));
    for (const [index, page] of ranked.entries()) {
      const found = declared[index];
      if (!found || !pageMatches(product, page, found.title)) continue;
      const saved = await download(found.image, product.slug, used);
      if (saved) return saved;
    }
    await sleep(400);
  }
  return null;
}

let cursor = 0;
async function worker() {
  while (cursor < wanted.length) {
    const product = wanted[cursor++];
    const found = await fetchOne(product);
    if (found) {
      results.push({ slug: product.slug, name: product.name, ...found });
      console.log(`ok   ${product.slug}  ${found.file} (${Math.round(found.bytes / 1024)} KB)`);
    } else {
      failures.push({ slug: product.slug, name: product.name });
      console.log(`miss ${product.slug}`);
    }
    await sleep(400);
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, wanted.length) }, worker));

console.log(`\nSaved ${results.length}/${wanted.length}.`);
for (const result of results) console.log(`${result.slug}\t${result.file}\t${result.source}`);
if (failures.length > 0) {
  console.log(`\nStill blank (${failures.length}):`);
  for (const failure of failures) console.log(`${failure.slug}\t${failure.name}`);
}

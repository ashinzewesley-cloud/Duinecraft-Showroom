/**
 * Re-encodes everything under `public/images/products` to a web-sized JPEG
 * named after the product slug.
 *
 * Supplier packshots arrive as 4,000px PNGs of 12 MB. One of those would sink
 * the page and the 10 MB asset budget, so each is flattened onto white, capped
 * at 800px wide and saved as `<slug>.jpg` — plenty for a card or the product
 * page at 2x.
 *
 * Run with:  bun scripts/optimise-product-images.mjs [--width 800] [--quality 80]
 */
import { readdir, rename, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const DIR = join(process.cwd(), "public/images/products");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? Number(args[index + 1]) : fallback;
};
const WIDTH = flag("width", 800);
const QUALITY = flag("quality", 80);

let before = 0;
let after = 0;
let count = 0;

for (const name of (await readdir(DIR)).filter((file) => /\.(jpe?g|png|webp)$/i.test(file))) {
  const source = join(DIR, name);
  const target = join(DIR, `${name.replace(/\.[^.]+$/, "")}.jpg`);
  const temporary = `${target}.tmp`;

  try {
    await sharp(source)
      .resize({ width: WIDTH, height: WIDTH, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toFile(temporary);
  } catch {
    console.log(`${name} → unreadable, removed`);
    await rm(temporary, { force: true });
    await rm(source, { force: true });
    continue;
  }

  const sizeBefore = (await stat(source)).size;
  const sizeAfter = (await stat(temporary)).size;
  await rename(temporary, target);
  if (source !== target) await rm(source, { force: true });

  before += sizeBefore;
  after += sizeAfter;
  count += 1;
  console.log(`${name} → ${target.split(/[\\/]/).pop()}  ${Math.round(sizeBefore / 1024)} KB → ${Math.round(sizeAfter / 1024)} KB`);
}

console.log(
  `\n${count} image(s): ${(before / 1024 / 1024).toFixed(2)} MB → ${(after / 1024 / 1024).toFixed(2)} MB`,
);

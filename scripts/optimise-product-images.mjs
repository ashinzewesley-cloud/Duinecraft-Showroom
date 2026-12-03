/**
 * Re-encodes everything under `public/images/products` to a web-sized JPEG
 * named after the product slug.
 *
 * Supplier packshots arrive as 4,000px PNGs of 12 MB. One of those would sink
 * the page and the 10 MB asset budget, so each is flattened onto white, capped
 * at 1,000px wide and saved as `<slug>.jpg`.
 *
 * Run with:  bun scripts/optimise-product-images.mjs
 */
import { readdir, rename, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const DIR = join(process.cwd(), "public/images/products");
const WIDTH = 1000;

for (const name of (await readdir(DIR)).filter((file) => /\.(jpe?g|png|webp)$/i.test(file))) {
  const source = join(DIR, name);
  const target = join(DIR, `${name.replace(/\.[^.]+$/, "")}.jpg`);
  const temporary = `${target}.tmp`;

  await sharp(source)
    .resize({ width: WIDTH, height: WIDTH, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(temporary);

  const before = (await stat(source)).size;
  const after = (await stat(temporary)).size;
  await rename(temporary, target);
  if (source !== target) await rm(source, { force: true });

  console.log(`${name} → ${target.split(/[\\/]/).pop()}  ${Math.round(before / 1024)} KB → ${Math.round(after / 1024)} KB`);
}

/**
 * Rewrites `lib/catalogue/images.ts` from the files in
 * `public/images/products`, so the catalogue map always matches the disk.
 *
 * Run with:  bun scripts/sync-product-images.mjs
 */
import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const DIR = join(process.cwd(), "public/images/products");
const TARGET = join(process.cwd(), "lib/catalogue/images.ts");

const files = (await readdir(DIR))
  .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
  .sort();
const slugs = files.map((file) => file.replace(/\.[^.]+$/, ""));

const entries = files
  .map((file) => `  ${JSON.stringify(file.replace(/\.[^.]+$/, ""))}: "/images/products/${file}",`)
  .join("\n");

const body = `/**
 * Product photography for the catalogue, keyed by product slug.
 *
 * Each file in \`public/images/products\` was taken from the model's own product
 * page — the manufacturer's shop or a retailer selling that exact part number —
 * so it shows the machine the price belongs to rather than a stock "laptop".
 * \`scripts/fetch-product-images.mjs\` finds them,
 * \`scripts/optimise-product-images.mjs\` shrinks them to a web JPEG and
 * \`scripts/sync-product-images.mjs\` regenerates this file. Edit the photos, not
 * this list.
 *
 * A slug with no entry here renders the tinted brand tile, which is the honest
 * thing to show until a real photo of that model turns up.
 */
export const PRODUCT_IMAGES: Record<string, string> = {
${entries}
};
`;

await writeFile(TARGET, body);
console.log(`${slugs.length} product images written to lib/catalogue/images.ts`);

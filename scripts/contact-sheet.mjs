/**
 * Builds numbered contact sheets from `public/images/products` so the fetched
 * photography can be checked without opening a hundred files.
 *
 * Run with:  bun scripts/contact-sheet.mjs
 * Writes `contact-sheet-1.jpg`, `contact-sheet-2.jpg`, … to the temp folder.
 */
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import sharp from "sharp";

const DIR = join(process.cwd(), "public/images/products");
const CELL = 260;
const COLS = 6;
const PER_SHEET = 30;

const files = (await readdir(DIR)).filter((file) => /\.(jpe?g|png|webp)$/i.test(file)).sort();

for (let start = 0; start < files.length; start += PER_SHEET) {
  const batch = files.slice(start, start + PER_SHEET);
  const rows = Math.ceil(batch.length / COLS);
  const composites = [];

  for (const [index, file] of batch.entries()) {
    const cell = await sharp(join(DIR, file))
      .resize({ width: CELL - 16, height: CELL - 16, fit: "contain", background: "#ffffff" })
      .flatten({ background: "#ffffff" })
      .toBuffer();
    const label = Buffer.from(
      `<svg width="${CELL}" height="26"><text x="6" y="19" font-family="sans-serif" font-size="17" fill="#b30000">${start + index + 1}</text></svg>`,
    );
    composites.push({ input: cell, left: (index % COLS) * CELL + 8, top: Math.floor(index / COLS) * CELL + 30 });
    composites.push({ input: label, left: (index % COLS) * CELL, top: Math.floor(index / COLS) * CELL });
  }

  const sheet = Number(start / PER_SHEET) + 1;
  const target = join(tmpdir(), `contact-sheet-${sheet}.jpg`);
  await sharp({
    create: { width: COLS * CELL, height: rows * CELL, channels: 3, background: "#ffffff" },
  })
    .composite(composites)
    .jpeg({ quality: 82 })
    .toFile(target);

  console.log(`${target}  ${batch.map((file, i) => `${start + i + 1}=${file.replace(/\.[^.]+$/, "")}`).join(" ")}`);
}

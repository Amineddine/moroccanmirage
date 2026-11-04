// Web derivatives of the client's camera originals: long edge 2400px,
// mozjpeg q80, metadata (including GPS) stripped, orientation applied.
// Originals are left untouched. Writes public/photos/<slug>.jpg plus
// scripts/photos-manifest.json. Input list: scripts/photo-originals.txt (one filename per line).
import sharp from "sharp";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

sharp.concurrency(2);
const files = readFileSync("scripts/photo-originals.txt", "utf8").split(/\r?\n/).filter(Boolean).map((f) => `public/${f}`);
const slug = (f) =>
  f.replace(/^public\//, "").replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = [];
for (const f of files) {
  const s = slug(f);
  const dest = `public/photos/${s}.jpg`;
  try {
    if (!existsSync(dest)) {
      await sharp(f, { sequentialRead: true, limitInputPixels: false })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true })
        .toFile(dest);
    }
    const m = await sharp(dest).metadata();
    out.push({ src: `/photos/${s}.jpg`, from: f.replace(/^public/, ""), w: m.width, h: m.height });
  } catch (e) {
    console.log("FAIL", f, e.message);
  }
}
writeFileSync("scripts/photos-manifest.json", JSON.stringify(out, null, 1));
console.log(out.length, "derived");

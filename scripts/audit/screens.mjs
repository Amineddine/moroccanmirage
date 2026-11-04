// True viewport captures while scrolling (pinned/scroll-driven sections render
// as a visitor sees them), composed into 2x2 contact sheets at half scale.
// node screens.mjs <outdir> <width> <height> <mobile 0|1> name=path ...
import { chromium } from "file:///C:/moroccanmirage2/node_modules/playwright/index.mjs";
import sharp from "file:///C:/moroccanmirage2/node_modules/sharp/dist/index.mjs";
import { mkdirSync } from "node:fs";

const [out, wArg, hArg, mobArg, ...targets] = process.argv.slice(2);
const W = Number(wArg), H = Number(hArg), mobile = mobArg === "1";
const STEP = Number(process.env.STEP || H);
const SCALE = Number(process.env.SCALE || 0.5);
const PER = Number(process.env.PER || 4); // screens per sheet
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();

for (const t of targets) {
  const [name, path] = t.split("=");
  await page.goto("http://localhost:3000" + path, { waitUntil: "load", timeout: 90000 });
  await page.waitForTimeout(2200);
  const shots = [];
  let y = 0;
  for (;;) {
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(Number(process.env.WAIT || 1300));
    shots.push(await page.screenshot({ type: "jpeg", quality: 80 }));
    if (y + H >= total - 2) break;
    y += STEP;
  }
  const sw = Math.round(W * SCALE), sh = Math.round(H * SCALE), gap = 10;
  const cols = mobile ? PER : 2;
  const rows = mobile ? 1 : Math.ceil(PER / 2);
  for (let s = 0; s * PER < shots.length; s++) {
    const group = shots.slice(s * PER, s * PER + PER);
    const comps = await Promise.all(group.map(async (buf, i) => ({
      input: await sharp(buf).resize({ width: sw }).toBuffer(),
      left: (i % cols) * (sw + gap),
      top: Math.floor(i / cols) * (sh + gap),
    })));
    await sharp({ create: { width: cols * sw + (cols - 1) * gap, height: rows * sh + (rows - 1) * gap, channels: 3, background: "#777" } })
      .composite(comps).jpeg({ quality: 72 }).toFile(`${out}/${name}-${W}-s${String(s).padStart(2, "0")}.jpg`);
  }
  console.log(`${name}: ${shots.length} screens -> ${Math.ceil(shots.length / PER)} sheets`);
}
await browser.close();

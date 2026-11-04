// node snap.mjs <name> <path> <width> [scale] [maxTiles]  -> full page, sliced into tall columns side by side
import { chromium } from "file:///C:/moroccanmirage2/node_modules/playwright/index.mjs";
import sharp from "file:///C:/moroccanmirage2/node_modules/sharp/dist/index.mjs";
const [name, path, wArg, sArg, tArg] = process.argv.slice(2);
const W = +wArg, scale = +(sArg || (W > 700 ? 0.35 : 0.6)), mob = W < 700;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: mob ? 812 : 900 }, isMobile: mob, hasTouch: mob, reducedMotion: process.env.RM ? "reduce" : "no-preference" });
const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 160))); p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 160)));
await p.goto("http://localhost:3000" + path, { waitUntil: "networkidle", timeout: 120000 });
let y = 0, H = await p.evaluate(() => document.documentElement.scrollHeight);
while (y < H) { y += 700; await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(700);
const buf = await p.screenshot({ fullPage: true, type: "png" });
const ox = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const m = await sharp(buf).metadata();
const sw = Math.round(m.width * scale), sh = Math.round(m.height * scale);
const small = await sharp(buf).resize({ width: sw }).toBuffer();
const colH = Math.min(sh, mob ? 2400 : 1600), cols = Math.min(+(tArg || 6), Math.ceil(sh / colH));
const comps = [];
for (let i = 0; i < cols; i++) { const top = i * colH, h = Math.min(colH, sh - top); if (h <= 0) break; comps.push({ input: await sharp(small).extract({ left: 0, top, width: sw, height: h }).toBuffer(), left: i * (sw + 8), top: 0 }); }
await sharp({ create: { width: cols * (sw + 8), height: colH, channels: 3, background: "#888" } }).composite(comps).jpeg({ quality: 70 }).toFile(`v-${name}-${W}.jpg`);
console.log(name, W, "h", m.height, "overflowX", ox, "errors", JSON.stringify(errs.slice(0, 4)));
await b.close();

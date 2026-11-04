// Phase 1 audit capture: every page template at 375 / 768 / 1440 / 1920.
// Scrolls each page through first so every IntersectionObserver reveal fires,
// then takes a full-page JPEG. Also records console errors and page heights.
import { chromium } from "file:///C:/moroccanmirage2/node_modules/playwright/index.mjs";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const OUT = process.argv[2] || "shots-before";
mkdirSync(OUT, { recursive: true });

const PAGES = [
  ["home", "/"],
  ["tours", "/tours"],
  ["city", "/tours/marrakech"],
  ["tour", "/tours/marrakech/marrakech-10-days"],
  ["grand", "/tours/the-grand-traverse"],
  ["places", "/places"],
  ["place", "/places/erg-chebbi"],
  ["excursions", "/excursions"],
  ["excursion", "/excursions/agafay"],
  ["customize", "/customize"],
  ["contact", "/contact"],
  ["about", "/about"],
  ["journal", "/journal"],
  ["article", "/journal/the-odyssey-in-morocco"],
  ["privacy", "/privacy"],
  ["terms", "/terms"],
  ["404", "/this-page-does-not-exist"],
];
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;

const WIDTHS = [
  { w: 375, h: 812, mobile: true },
  { w: 768, h: 1024, mobile: true },
  { w: 1440, h: 900, mobile: false },
  { w: 1920, h: 1080, mobile: false },
];
const onlyW = process.env.W ? process.env.W.split(",").map(Number) : null;

const browser = await chromium.launch();
const report = [];

for (const vp of WIDTHS) {
  if (onlyW && !onlyW.includes(vp.w)) continue;
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: 1,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
  });
  const page = await ctx.newPage();
  for (const [name, path] of PAGES) {
    if (only && !only.includes(name)) continue;
    const errors = [];
    const onConsole = (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); };
    const onErr = (e) => errors.push("pageerror: " + String(e).slice(0, 200));
    page.on("console", onConsole);
    page.on("pageerror", onErr);
    const res = await page.goto(BASE + path, { waitUntil: "load", timeout: 90000 });
    await page.waitForTimeout(1200);
    // Walk the page so every reveal fires and every lazy image loads.
    let y = 0;
    let H = await page.evaluate(() => document.documentElement.scrollHeight);
    while (y < H) {
      y += Math.round(vp.h * 0.7);
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(140);
      H = await page.evaluate(() => document.documentElement.scrollHeight);
    }
    await page.waitForTimeout(1600);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1500);
    const file = `${OUT}/${name}-${vp.w}.jpg`;
    await page.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 72 });
    // A true first-screen capture too (what a visitor sees before scrolling).
    await page.screenshot({ path: `${OUT}/${name}-${vp.w}-fold.jpg`, type: "jpeg", quality: 80 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    report.push({ name, path, w: vp.w, status: res?.status(), height: H, overflowX: overflow, errors });
    page.off("console", onConsole);
    page.off("pageerror", onErr);
    console.log(`${vp.w} ${name} h=${H} status=${res?.status()} ox=${overflow} errs=${errors.length}`);
  }
  await ctx.close();
}
await browser.close();
writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log("done");

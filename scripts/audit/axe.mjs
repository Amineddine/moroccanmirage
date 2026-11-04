// axe-core (WCAG 2.0/2.1/2.2 A+AA + best-practice) on every page template at
// 375 and 1440, after walking the page so every reveal has resolved.
import { chromium } from "file:///C:/moroccanmirage2/node_modules/playwright/index.mjs";
import { readFileSync, writeFileSync } from "node:fs";

const AXE = readFileSync(new URL("../../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const OUT = process.argv[2] || "axe-before.json";
const PAGES = [
  ["home", "/"], ["tours", "/tours"], ["city", "/tours/marrakech"],
  ["tour", "/tours/marrakech/marrakech-10-days"], ["grand", "/tours/the-grand-traverse"],
  ["places", "/places"], ["place", "/places/erg-chebbi"], ["excursions", "/excursions"],
  ["excursion", "/excursions/agafay"], ["customize", "/customize"], ["contact", "/contact"],
  ["about", "/about"], ["journal", "/journal"], ["article", "/journal/the-odyssey-in-morocco"],
  ["privacy", "/privacy"], ["terms", "/terms"], ["404", "/nope-404"],
];
const b = await chromium.launch();
const all = [];
for (const [W, H, mob] of [[1440, 900, false], [375, 812, true]]) {
  const p = await b.newPage({ viewport: { width: W, height: H }, isMobile: mob, hasTouch: mob });
  for (const [name, path] of PAGES) {
    await p.goto("http://localhost:3000" + path, { waitUntil: "load" });
    await p.waitForTimeout(800);
    let y = 0, T = await p.evaluate(() => document.documentElement.scrollHeight);
    while (y < T) { y += H * 0.8; await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(90); T = await p.evaluate(() => document.documentElement.scrollHeight); }
    await p.waitForTimeout(1800);
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(600);
    await p.addScriptTag({ content: AXE });
    const res = await p.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } });
      return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, targets: v.nodes.slice(0, 4).map((x) => x.target.join(" ") + (x.any?.[0]?.message ? "  :: " + x.any[0].message.slice(0, 140) : "")) }));
    });
    all.push({ name, w: W, violations: res });
    console.log(`${W} ${name}: ${res.length} rules, ${res.reduce((s, v) => s + v.n, 0)} nodes ${res.map((v) => v.id + "(" + v.n + ")").join(" ")}`);
  }
  await p.close();
}
await b.close();
writeFileSync(OUT, JSON.stringify(all, null, 2));

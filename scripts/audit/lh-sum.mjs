// Summarise Lighthouse JSONs: scores, core metrics, LCP element, and every failing audit.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const dir = process.argv[2] || "lh-before";
const rows = [];
const fails = new Map();
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const j = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  const c = j.categories, a = j.audits;
  const s = (k) => Math.round((c[k]?.score ?? 0) * 100);
  const m = (k) => a[k]?.numericValue;
  const lcpEl = a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? "";
  const bytes = a["total-byte-weight"]?.numericValue;
  rows.push({
    page: f.replace(".json", ""), perf: s("performance"), a11y: s("accessibility"), bp: s("best-practices"), seo: s("seo"),
    fcp: (m("first-contentful-paint") / 1000).toFixed(2), lcp: (m("largest-contentful-paint") / 1000).toFixed(2),
    tbt: Math.round(m("total-blocking-time")), cls: m("cumulative-layout-shift").toFixed(3), si: (m("speed-index") / 1000).toFixed(2),
    kb: Math.round(bytes / 1024), lcpEl: lcpEl.slice(0, 110),
  });
  for (const [id, au] of Object.entries(a)) {
    if (au.scoreDisplayMode === "notApplicable" || au.scoreDisplayMode === "manual" || au.scoreDisplayMode === "informative") continue;
    if (au.score !== null && au.score < 0.9) {
      const e = fails.get(id) ?? { title: au.title, pages: [], val: [] };
      e.pages.push(f.replace(".json", ""));
      if (au.displayValue) e.val.push(au.displayValue);
      fails.set(id, e);
    }
  }
}
rows.sort((x, y) => x.page.localeCompare(y.page));
console.table(rows.map(({ lcpEl, ...r }) => r));
console.log("\nLCP elements:");
rows.forEach((r) => console.log(`  ${r.page}: ${r.lcpEl}`));
console.log("\nFailing audits (<0.9):");
[...fails].sort((a, b) => b[1].pages.length - a[1].pages.length).forEach(([id, e]) => console.log(`  ${id} [${e.pages.length}] ${e.title} :: ${e.pages.join(",")} ${e.val.slice(0, 3).join(" | ")}`));
writeFileSync(`${dir}-summary.json`, JSON.stringify({ rows, fails: Object.fromEntries(fails) }, null, 2));

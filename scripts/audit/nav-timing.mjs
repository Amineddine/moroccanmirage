// How long does a click take to deliver the next page? (Horizon curtain vs. reduced motion)
// Also: capture the curtain mid-close, and check what keyboard focus does after navigation.
import { chromium } from "file:///C:/moroccanmirage2/node_modules/playwright/index.mjs";
const b = await chromium.launch();
for (const reduced of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? "reduce" : "no-preference" });
  const p = await ctx.newPage();
  const times = [];
  for (const [from, sel, to] of [["/", 'a[href="/tours"]', "/tours"], ["/tours", 'a[href="/about"]', "/about"], ["/about", 'a[href="/customize"]', "/customize"]]) {
    await p.goto("http://localhost:3000" + from, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    const t0 = Date.now();
    await p.click(`header ${sel}`);
    if (!reduced && from === "/") { await p.waitForTimeout(330); await p.screenshot({ path: "screens/horizon-mid.jpg", type: "jpeg", quality: 70 }); }
    await p.waitForURL("**" + to);
    const tUrl = Date.now() - t0;
    // "usable": curtain idle (or absent) and the new h1 visible
    await p.waitForFunction(() => {
      const h = document.querySelector(".horizon");
      const idle = !h || getComputedStyle(h).display === "none" || h.getAttribute("data-phase") === "idle";
      const h1 = document.querySelector("main h1");
      return idle && h1 && getComputedStyle(h1).opacity === "1";
    }, null, { timeout: 15000 });
    const tUsable = Date.now() - t0;
    const focus = await p.evaluate(() => document.activeElement?.tagName + (document.activeElement?.className ? "." + String(document.activeElement.className).split(" ")[0] : ""));
    times.push(`${from}→${to}: url ${tUrl}ms, readable ${tUsable}ms, focus=${focus}`);
  }
  console.log(reduced ? "REDUCED MOTION" : "MOTION", "\n  " + times.join("\n  "));
  await ctx.close();
}
await b.close();

// Captures the case as the page and its engine show it: the facts js/story.js computes from data/story.js,
// the data files' hashes, and in English and German the three key figures at every step and after each of
// the three decisions, with the decision's outcome. history/case-before.json is this script's output on the
// base commit (history/base.txt), taken before the rebuild; history/case-parity.mjs compares the branch to it.
// Usage: node history/case-capture.mjs [<app root>] > out.json   (Playwright on NODE_PATH)
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(process.argv[2] || ".");
const { serveStatic, launchBrowser } = await import(pathToFileURL(path.join(ROOT, "tests/lib/harness.mjs")).href);
const { F } = await import(pathToFileURL(path.join(ROOT, "tests/lib/app.mjs")).href);
const sha = (f) => createHash("sha256").update(readFileSync(path.join(ROOT, f))).digest("hex");
const plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (k === "D" || k === "counts" ? undefined : x)));

export async function capture(root = ROOT) {
  const server = await serveStatic(root, 9100 + Math.floor(Math.random() * 300));
  const browser = await launchBrowser();
  const out = { facts: plain(F), data: { "data/story.js": sha("data/story.js"), "data/inventory.js": sha("data/inventory.js") }, pages: {} };
  try {
    for (const lang of ["en", "de"]) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await ctx.newPage();
      await page.goto(`${server.base}?guide=0&lang=${lang}`);
      await page.waitForFunction(() => document.documentElement.dataset.boot === "ready");
      const kpis = () => page.evaluate(() => [...document.querySelectorAll("[data-vc-kpi]")].map((el) => {
        const v = el.querySelector(".vc-stat__value").cloneNode(true);
        v.querySelectorAll(".vc-stat__was, s, [hidden]").forEach((s) => s.remove());
        const t = (x) => (x ? x.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : "");
        return { kpi: el.getAttribute("data-vc-kpi"), label: t(el.querySelector(".vc-stat__label")), value: t(v), note: t(el.querySelector(".vc-stat__note")) };
      }));
      const steps = [];
      for (let i = 0; i < 5; i += 1) {
        await page.evaluate((n) => { window.dutyRadar.restart(); window.dutyRadar.goTo(n); }, i);
        await page.waitForTimeout(100);
        steps.push(await kpis());
      }
      const decisions = {};
      for (const choice of ["merge", "register_retrieval", "keep"]) {
        await page.evaluate((c) => { window.dutyRadar.restart(); window.dutyRadar.goTo(4); window.dutyRadar.decide(c); }, choice);
        await page.waitForTimeout(100);
        const outcome = await page.evaluate(() => (document.getElementById("decision-outcome")?.textContent || "").replace(/\s+/g, " ").trim());
        decisions[choice] = { kpis: await kpis(), outcome };
      }
      out.pages[lang] = { steps, decisions };
      await ctx.close();
    }
  } finally { await browser.close(); await server.close(); }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(await capture(), null, 1));

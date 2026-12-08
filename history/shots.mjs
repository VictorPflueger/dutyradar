// Takes the pull request's screenshots: each of the five steps and the merge decided, at 1920 × 1080,
// 1280 × 720 and 375 × 812, light and dark, English and German, into history/shots/after-*.jpg.
// Usage: NODE_PATH=<global modules> node history/shots.mjs
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { launchBrowser, serveStatic, openPage, decideOn } = await import(pathToFileURL(path.join(ROOT, "tests", "lib", "harness.mjs")).href);
const server = await serveStatic(ROOT, 9300 + Math.floor(Math.random() * 300));
const browser = await launchBrowser();
let n = 0;
try {
  for (const [size, width, height] of [["1920x1080", 1920, 1080], ["1280x720", 1280, 720], ["375", 375, 812]]) {
    for (const theme of ["light", "dark"]) for (const lang of ["en", "de"]) {
      for (const view of ["target", "reads", "twice", "prices", "decide", "decided"]) {
        const { page, ctx } = await openPage(browser, server.base, `?guide=0&lang=${lang}&step=${view === "decided" ? "decide" : view}`, { width, height, theme });
        if (view === "decided") await decideOn(page, "merge");
        await page.waitForTimeout(700);
        await page.screenshot({ path: path.join(ROOT, "history", "shots", `after-${size}-${theme}-${lang}-${view}.jpg`), type: "jpeg", quality: 80 });
        n += 1;
        await ctx.close();
      }
    }
  }
} finally { await browser.close(); await server.close(); }
console.log(`${n} screenshots in history/shots/`);

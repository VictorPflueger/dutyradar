// The runnable gates of history/GATES.md, the Vici 2.0 rebuild of Duty Radar (3.0.0). Each prints
// "GATE <name> OK" only when everything it names holds, and exits 1 with what failed otherwise.
// ViciDesign comes from VICI_DIR or ../ViciDesign, release 1.0.0 of this repository from DR_LEGACY or
// ../dutyradar-1.0.0, Playwright from NODE_PATH or `npm root -g`, as the test suites find them.
// Usage: node history/gates.mjs <vici|ci-pin|page|guide|idle|exhibit|figures-move|case|run-checks|suites|tests-kept|icon|docs|shots>
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VICI = path.resolve(process.env.VICI_DIR || path.join(ROOT, "..", "ViciDesign"));
const LEGACY = path.resolve(process.env.DR_LEGACY || path.join(ROOT, "..", "dutyradar-1.0.0"));
const PIN = "bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235";
const LEGACY_PIN = "737761935b5a28f8d80744b43950798a7f8d59e4";
const BASE = readFileSync(path.join(ROOT, "history", "base.txt"), "utf8").trim();
const npmRoot = () => { try { return execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(); } catch { return ""; } };
const NODE_PATH = process.env.NODE_PATH || npmRoot();
process.env.NODE_PATH = NODE_PATH;
const ENV = { ...process.env, VICI_DIR: VICI, DR_LEGACY: LEGACY, NODE_PATH };
const read = (f) => readFileSync(path.join(ROOT, f), "utf8");
const LANGS = ["en", "de"];
const STEPS = ["target", "reads", "twice", "prices", "decide"];
const CHOICES = ["merge", "register_retrieval", "keep"];

const problems = [];
const fail = (what) => problems.push(what);
function run(args, { cwd = ROOT, timeout = 40 * 60 * 1000 } = {}) {
  const r = spawnSync(process.execPath, args, { cwd, env: ENV, encoding: "utf8", timeout, maxBuffer: 512 * 1024 * 1024 });
  return { code: r.status, out: `${r.stdout || ""}${r.stderr || ""}` };
}
const tail = (out, n = 8) => out.split("\n").filter((l) => /FAIL|Error|✗/.test(l)).slice(0, n).join(" | ") || out.split("\n").filter(Boolean).slice(-n).join(" | ");
const harness = () => import(pathToFileURL(path.join(ROOT, "tests", "lib", "harness.mjs")).href);
const viciLib = (f) => import(pathToFileURL(path.join(VICI, "scripts", "lib", f)).href);
async function serve() {
  const { serveStatic } = await harness();
  return serveStatic(ROOT, 9500 + Math.floor(Math.random() * 400));
}
/** A page at the address, the guide closed, ready. */
async function open(browser, base, query, { width = 1280, height = 720, theme = "light" } = {}) {
  const { openPage } = await harness();
  return openPage(browser, base, query, { width, height, theme });
}
const walkFiles = (base, rel = "") => readdirSync(path.join(base, rel)).flatMap((f) => {
  const p = path.join(rel, f);
  return statSync(path.join(base, p)).isDirectory() ? walkFiles(base, p) : [p.split(path.sep).join("/")];
});

const GATES = {
  // G1: vici/ is the pinned commit's dist/ and assets/, byte for byte, and nothing else of Vici's.
  async vici() {
    let head = "";
    try { head = execFileSync("git", ["-C", VICI, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { fail(`no ViciDesign git checkout at ${VICI}`); }
    if (head && head !== PIN) fail(`ViciDesign is at ${head}, not the pin ${PIN}`);
    const theirs = ["dist", "assets"].flatMap((d) => walkFiles(VICI, d));
    if (theirs.length < 50) fail(`the pin shows only ${theirs.length} files in dist/ and assets/`);
    for (const f of theirs) {
      const ours = path.join(ROOT, "vici", f);
      if (!existsSync(ours)) fail(`vici/${f} is missing`);
      else if (!readFileSync(ours).equals(readFileSync(path.join(VICI, f)))) fail(`vici/${f} differs from ViciDesign`);
    }
    const extra = walkFiles(path.join(ROOT, "vici")).filter((f) => !theirs.includes(f) && f !== "README.md" && f !== "LICENSE");
    if (extra.length) fail(`vici/ holds files the pin does not: ${extra.slice(0, 5).join(", ")}`);
    if (!/"version":\s*"2\.0\.0"/.test(readFileSync(path.join(VICI, "package.json"), "utf8"))) fail("the pinned ViciDesign is not version 2.0.0");
    if (!read("vici/README.md").includes(PIN.slice(0, 7))) fail("vici/README.md does not name the pin");
    // No 1.x name left in the app's own files.
    const own = ["index.html", "css/app.css", ...readdirSync(path.join(ROOT, "js")).map((f) => `js/${f}`)];
    for (const f of own) {
      const hit = read(f).match(/\bvc-(?:cell|hex|capsule|shell|band|header__band)\b|--vc-hex\b|globe-hex|--vc-feature|vc-tag--feature-solid|\bvc-icon--pause\b/);
      if (hit) fail(`${f} still uses the 1.x name ${hit[0]}`);
    }
  },
  // G2: CI checks out ViciDesign at the pin, release 1.0.0 at its commit, and nothing else.
  async "ci-pin"() {
    const ci = read(".github/workflows/tests.yml");
    const refs = [...ci.matchAll(/^\s*ref:\s*([0-9a-f]{7,40})\s*$/gm)].map((m) => m[1]);
    if (refs.length !== 2 || !refs.includes(PIN) || !refs.includes(LEGACY_PIN)) fail(`the workflow checks out ${refs.join(", ") || "nothing"}, not the pin and 1.0.0`);
    if (!/repository:\s*VictorPflueger\/ViciDesign\s*\n\s*ref:\s*bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235/.test(ci)) fail("ViciDesign is not checked out at the pin");
    if (!/run-all\.mjs --require-vici --require-legacy/.test(ci)) fail("CI does not run every suite with Vici and 1.0.0 required");
  },
  // G3: Vici's page check on every HTML file of the app.
  async page() {
    const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
    if (!pages.length) fail("no HTML file");
    for (const f of pages) {
      const r = run([path.join(VICI, "integrations", "claude", "skills", "vici", "scripts", "check-page.mjs"), path.join(ROOT, f), "--storage-allow", "js/lang.js"]);
      if (r.code !== 0 || !/^PAGE OK$/m.test(r.out)) fail(`${f}: ${tail(r.out)}`);
      if (!/✓ nothing moves on by itself/.test(r.out)) fail(`${f}: check-page did not report its auto-advance check`);
    }
  },
  // G4: ViciDesign's drive of the guide, over http.
  async guide() {
    const server = await serve();
    try {
      const r = await new Promise((resolve) => {
        const child = spawn(process.execPath, [path.join(VICI, "scripts", "check-guide-render.mjs"), server.base], { cwd: VICI, env: ENV });
        let out = "";
        child.stdout.on("data", (d) => { out += d; });
        child.stderr.on("data", (d) => { out += d; });
        const timer = setTimeout(() => child.kill("SIGKILL"), 10 * 60 * 1000);
        child.on("close", (code) => { clearTimeout(timer); resolve({ code, out }); });
      });
      if (r.code !== 0 || !/GUIDE BEHAVIOUR OK/.test(r.out)) fail(`check-guide-render: ${tail(r.out)}`);
    } finally { await server.close(); }
  },
  // G5: nothing moves on by itself. Each step reached by Next (so the map's replay runs), each step reached
  // by its address, and each decision, in both languages, left alone for 30 seconds; a planted timer that
  // presses Next must be caught first.
  async idle() {
    const { launchBrowser } = await harness();
    const { autoAdvanceProblems } = await viciLib("advance.mjs");
    const browser = await launchBrowser();
    const server = await serve();
    const look = (p) => p.evaluate(() => {
      const t = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
      return {
        step: new URL(location.href).searchParams.get("step"),
        current: [...document.querySelectorAll("#steps .vc-step__button")].findIndex((b) => b.getAttribute("aria-current") === "step"),
        claim: t(document.getElementById("story-title")),
        kpis: [...document.querySelectorAll("[data-vc-kpi]")].map(t).join(" | "),
        bar: t(document.getElementById("turn")),
        replaying: Boolean(window.dutyRadar?.state.replay),
        html: document.documentElement.outerHTML
      };
    });
    const COUNTDOWN = /\b(in|noch)\s+\d+\s*(s|sec|seconds|Sekunden)\b|\b\d+\s*s\b|\b\d{1,2}:\d{2}\b/i;
    try {
      const views = [];
      for (const lang of LANGS) {
        const q = `?guide=0&lang=${lang}`;
        for (const [i, id] of STEPS.entries()) {
          views.push({ name: `${lang} ${id} by address`, query: `${q}&step=${id}`, act: null });
          if (i > 0) views.push({ name: `${lang} ${id} by Next`, query: `${q}&step=${STEPS[i - 1]}`, act: async (p) => { await p.click("#play"); } });
        }
        for (const c of CHOICES) views.push({ name: `${lang} decided ${c}`, query: `${q}&step=decide`, act: async (p) => { const { decideOn } = await harness(); await decideOn(p, c); } });
      }
      views.push({ name: "control: a planted timer that presses Next", query: "?guide=0&lang=en&step=target", act: async (p) => { await p.evaluate(() => setTimeout(() => document.getElementById("play").click(), 3000)); }, control: true });
      const opened = [];
      for (const v of views) {
        const { page, errors } = await open(browser, server.base, v.query);
        if (v.act) await v.act(page);
        await page.waitForTimeout(200);
        opened.push({ ...v, page, errors, before: await look(page) });
      }
      await new Promise((r) => setTimeout(r, 30000));
      let steady = 0;
      for (const v of opened) {
        const after = await look(v.page);
        const moved = ["step", "current", "claim", "kpis", "bar"].filter((k) => after[k] !== v.before[k]);
        if (v.control) { if (!moved.length) fail("the planted timer that presses Next was not caught: the check cannot fail"); continue; }
        if (moved.length) fail(`${v.name}: ${moved.join(", ")} changed in 30 s without input`);
        if (after.replaying) fail(`${v.name}: the replay still runs after 30 s`);
        if (COUNTDOWN.test(after.bar)) fail(`${v.name}: the bar shows a countdown: ${after.bar}`);
        const adv = autoAdvanceProblems(after.html);
        if (adv.length) fail(`${v.name}: autoAdvanceProblems: ${adv.join("; ")}`);
        for (const e of v.errors) fail(`${v.name}: page error ${e}`);
        if (!moved.length) steady += 1;
      }
      if (steady !== opened.length - 1 || steady !== 2 * (5 + 4 + 3)) fail(`${steady} views held still, not 24`);
      else console.log(`24 views held still for 30 s (5 steps by address, 4 by Next, 3 decisions, in English and German); the planted timer was caught.`);
    } finally { await server.close(); await browser.close(); }
  },
  // G6: the exhibit layout at 1280 × 720 on every step and after each decision, in both languages and themes.
  async exhibit() {
    const { launchBrowser, decideOn } = await harness();
    const browser = await launchBrowser();
    const server = await serve();
    let views = 0;
    try {
      for (const theme of ["light", "dark"]) for (const lang of LANGS) {
        for (const view of [...STEPS, ...CHOICES.map((c) => `decided ${c}`)]) {
          const decided = view.startsWith("decided ") ? view.slice(8) : null;
          const { page, ctx } = await open(browser, server.base, `?guide=0&lang=${lang}&step=${decided ? "decide" : view}`, { theme });
          if (decided) { await decideOn(page, decided); await page.waitForTimeout(300); }
          const bad = await page.evaluate(() => {
            const out = [];
            const W = innerWidth;
            const H = innerHeight;
            const box = (el) => el && el.getBoundingClientRect();
            const inView = (el) => { const r = box(el); return r && r.width > 0 && r.height > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= H + 1 && r.right <= W + 1; };
            const band = document.querySelector("body.vc-screen > header.vc-header");
            if (!band || !inView(band)) out.push("no band in view");
            if (!band?.querySelector(".vc-header__brand .vc-icon--filter")) out.push("the band has no filter icon");
            if (!/^(SIMULATION|LIVE)$/.test(band?.querySelector(".sim-tag, #mode-tag")?.textContent.trim() || "")) out.push("the band says neither SIMULATION nor LIVE");
            if (!band?.querySelector("ol.vc-stepper .vc-step__button[aria-current='step']")) out.push("no stepper with the current step");
            if (![...band?.querySelectorAll("[data-vc-guide-open]") || []].some(inView)) out.push("no How it works button in view");
            if (!band?.querySelector("[data-vc-theme-toggle], .vc-theme-toggle, #theme-toggle")) out.push("no theme toggle in the band");
            const h1 = document.querySelectorAll("h1");
            const claim = document.querySelector(".vc-screen__head h1.vc-claim");
            if (h1.length !== 1 || !claim || !inView(claim)) out.push("not one h1 claim in view");
            if (claim?.querySelectorAll("mark").length !== 1) out.push(`the claim has ${claim?.querySelectorAll("mark").length} marks, not one`);
            const stats = [...document.querySelectorAll(".vc-screen__head .vc-figures .vc-stat[data-vc-kpi]")];
            if (stats.length !== 3 || !stats.every(inView)) out.push(`${stats.length} key figures in view, not 3`);
            if (claim && stats.length && !(box(stats[0]).left > box(claim).left && box(stats[0]).top < box(claim).bottom)) out.push("the key figures are not top right of the claim");
            const exhibits = [...document.querySelectorAll(".vc-screen__body figure.vc-exhibit")].filter((f) => box(f).width > 0);
            if (exhibits.length !== 2) out.push(`${exhibits.length} exhibits, not 2`);
            for (const f of exhibits) {
              if (!/^(Exhibit|Abbildung) \d+\.\d+$/.test(f.querySelector("figcaption .vc-exhibit__no")?.textContent.trim() || "")) out.push(`exhibit ${f.id || f.className} has no number`);
              const src = f.querySelector(".vc-exhibit__source");
              if (!src || src.hidden || !/^(Source|Quelle|Sources|Quellen):/.test(src.textContent.trim())) out.push(`exhibit ${f.id || f.className} has no source line`);
              if (f.querySelectorAll(".vc-exhibit__point, [data-vc-point]").length > 1) out.push(`exhibit ${f.id || f.className} makes more than one point`);
            }
            const turn = document.querySelector(".vc-turn");
            // The action: Next, the decision's button, or Start again once decided (Back is not the action).
            const action = [...(turn?.querySelectorAll("#play, #decide") || [])].find((b) => b.offsetParent);
            if (!turn || !inView(turn) || !action || !inView(action)) out.push("no decision bar with its action in view");
            const byline = document.querySelector(".vc-screen__foot .vc-byline");
            if (!byline || !inView(byline) || [...document.querySelectorAll(".vc-byline")].filter((b) => !b.closest("dialog")).length !== 1) out.push("the byline is not once, in the foot, in view");
            if (document.documentElement.scrollHeight > H + 1 || document.documentElement.scrollWidth > W + 1) out.push("the page scrolls");
            return out;
          });
          for (const b of bad) fail(`${theme} ${lang} ${view}: ${b}`);
          views += 1;
          await ctx.close();
        }
      }
      if (views !== 32) fail(`${views} views, not 32`);
      else console.log("32 views (5 steps and 3 decisions, 2 languages, 2 themes) at 1280 × 720 are Vici 2.0 exhibits.");
    } finally { await server.close(); await browser.close(); }
  },
  // G7: each decision moves a key figure through Vici.figure: the tile it changed carries data-vc-changed and
  // the new value sits in a mark; before the decision no tile is marked.
  async "figures-move"() {
    const { launchBrowser, decideOn } = await harness();
    const browser = await launchBrowser();
    const server = await serve();
    const marks = (p) => p.evaluate(() => [...document.querySelectorAll("[data-vc-kpi]")].filter((k) => k.hasAttribute("data-vc-changed") && k.querySelector(".vc-stat__value mark")).map((k) => k.id));
    try {
      for (const lang of LANGS) for (const c of CHOICES) {
        const { page, ctx } = await open(browser, server.base, `?guide=0&lang=${lang}&step=decide`);
        const before = await marks(page);
        if (before.length) fail(`${lang} ${c}: tiles marked before the decision: ${before.join(", ")}`);
        await decideOn(page, c);
        await page.waitForTimeout(300);
        const after = await marks(page);
        const want = c === "keep" ? ["kpi-stake"] : ["kpi-stake", "kpi-cut"];
        if (after.join() !== want.join()) fail(`${lang} ${c}: marked ${after.join(", ") || "nothing"}, not ${want.join(", ")}`);
        const was = await page.evaluate(() => [...document.querySelectorAll("[data-vc-changed] .vc-stat__was")].filter((s) => !s.hidden && s.textContent.trim()).length);
        if (was !== want.length) fail(`${lang} ${c}: ${was} old values struck through, not ${want.length}`);
        await ctx.close();
      }
    } finally { await server.close(); await browser.close(); }
  },
  // G8: the case is unchanged: history/case-capture.mjs on this branch equals history/case-before.json, taken
  // with the same script on the base commit (history/base.txt).
  async case() {
    const r = run(["history/case-capture.mjs", ROOT]);
    if (r.code !== 0) { fail(`case-capture: ${tail(r.out)}`); return; }
    let now;
    try { now = JSON.parse(r.out); } catch { fail("case-capture printed no JSON"); return; }
    const before = JSON.parse(read("history/case-before.json"));
    const flat = (o, p = "", out = {}) => { if (o && typeof o === "object") for (const k of Object.keys(o)) flat(o[k], `${p}/${k}`, out); else out[p] = o; return out; };
    const A = flat(now);
    const B = flat(before);
    const keys = new Set([...Object.keys(A), ...Object.keys(B)]);
    let n = 0;
    for (const k of keys) if (A[k] !== B[k]) { n += 1; if (n <= 10) fail(`${k}: ${JSON.stringify(B[k])} before, ${JSON.stringify(A[k])} now`); }
    if (Object.keys(B).length < 200) fail(`case-before.json holds only ${Object.keys(B).length} values`);
    if (!n) console.log(`${keys.size} values equal: facts, data hashes, key figures at every step and after every decision, both languages.`);
  },
  // G9: Vici's pure checks on every rendered screen, and what the browser keeps after a full run.
  async "run-checks"() {
    const { launchBrowser, decideOn } = await harness();
    const { exhibitProblems } = await viciLib("exhibit.mjs");
    const { countProblems } = await viciLib("counts.mjs");
    const { panelProblems } = await viciLib("panels.mjs");
    const { provisionalProblems } = await viciLib("provisional.mjs");
    const { writingProblems } = await viciLib("writing.mjs");
    const { shortFormProblems } = await viciLib("shortforms.mjs");
    const { recordIdProblems } = await viciLib("ids.mjs");
    const { autoAdvanceProblems } = await viciLib("advance.mjs");
    const { bylineProblems } = await viciLib("byline.mjs");
    const { storedKeyProblems } = await viciLib("storage.mjs");
    const { recordIds } = await import(pathToFileURL(path.join(ROOT, "tests", "lib", "ids.mjs")).href);
    const load = (f, key) => { const sb = { window: {} }; vm.createContext(sb); vm.runInContext(read(f), sb); return sb.window[key]; };
    const D = load("data/story.js", "DUTY_RADAR");
    const inv = load("data/inventory.js", "DUTY_RADAR_INVENTORY");
    const IDS = [...new Set([...recordIds(D), ...inv.duties.map((d) => d.id), ...inv.discarded.map((d) => d.id), ...inv.clusters.map((c) => c.id), ...Object.keys(inv.populations)])];
    const checks = (html, step) => [
      ["exhibits", exhibitProblems(html)], ["counts", countProblems(html)], ["panels", panelProblems(html)], ["provisional", provisionalProblems(html)],
      ["writing", writingProblems(html)], ["short forms", shortFormProblems(step)], ["record ids", recordIdProblems(html, IDS)],
      ["no advance", autoAdvanceProblems(html)], ["byline", bylineProblems(html)]
    ];
    // What the screen shows: elements the layout leaves out (display: none, such as the map's short titles
    // below 1440 px) are not on the screen and leave the snapshot.
    const snap = (p) => p.evaluate(() => {
      document.querySelectorAll("[data-gate-gone]").forEach((x) => x.removeAttribute("data-gate-gone"));
      for (const el of document.querySelectorAll("main *, header *, footer *")) if (!el.closest("dialog") && !el.getClientRects().length && getComputedStyle(el).display === "none") el.setAttribute("data-gate-gone", "");
      const doc = document.documentElement.cloneNode(true);
      doc.querySelectorAll("[data-gate-gone]").forEach((x) => x.remove());
      doc.querySelectorAll("script, #boot").forEach((x) => x.remove());
      const seen = (sel) => { const el = document.querySelector(sel)?.cloneNode(true); if (!el) return ""; el.querySelectorAll("[hidden], [data-gate-gone], dialog:not([open])").forEach((x) => x.remove()); return el.outerHTML; };
      return { html: `<!doctype html>${doc.outerHTML.replace(/<!--[\s\S]*?-->/g, "")}`, step: [".vc-screen__head", ".vc-screen__body", "#turn"].map(seen).join("\n").replace(/<!--[\s\S]*?-->/g, "") };
    });
    const browser = await launchBrowser();
    const server = await serve();
    try {
      // Controls: each check fails on a planted mistake in a real screen.
      {
        const { page, ctx } = await open(browser, server.base, "?guide=0&lang=en&step=twice");
        const { html, step } = await snap(page);
        const plant = (what, bad, fn) => { if (!fn(bad).length) fail(`control not caught: ${what}`); };
        plant("an exhibit without its source line", html.replace(/<p class="vc-exhibit__source"[^>]*>[\s\S]*?<\/p>/, ""), exhibitProblems);
        plant("a count that opens nothing", html.replace("</main>", '<button type="button" class="vc-count">3</button></main>'), countProblems);
        plant("a panel without its label", html.replace(/<p class="vc-panel-label"[^>]*>[\s\S]*?<\/p>/, ""), panelProblems);
        plant("an em dash", html.replace("</main>", "<p>The merge saves more — much more.</p></main>"), writingProblems);
        plant("a short form never written out", step.replace("</h1>", " ZQXB</h1>"), (h) => shortFormProblems(h));
        plant("the cluster's id on screen", html.replace("</main>", `<p>Cluster ${D.cluster.id}</p></main>`), (h) => recordIdProblems(h, IDS));
        plant("a Play button", html.replace("</main>", '<button type="button">Play</button></main>'), autoAdvanceProblems);
        plant("a stray key in local storage", { local: ["vc-theme", "dr.lang", "dr.tour"], session: [] }, (s) => storedKeyProblems(s, { prefix: "dr" }));
        await ctx.close();
      }
      let screens = 0;
      for (const lang of LANGS) {
        for (const c of CHOICES) {
          const { page, ctx } = await open(browser, server.base, `?guide=0&lang=${lang}`);
          for (const [i, id] of STEPS.entries()) {
            if (i) { await page.click("#play"); await page.evaluate(() => window.dutyRadar.stopReplay()); }
            await page.waitForTimeout(150);
            if (c === CHOICES[0]) { const s = await snap(page); screens += 1; for (const [name, found] of checks(s.html, s.step)) for (const f of found) fail(`${lang} ${id}: ${name}: ${f}`); }
          }
          await decideOn(page, c);
          await page.waitForTimeout(250);
          const s = await snap(page);
          screens += 1;
          for (const [name, found] of checks(s.html, s.step)) for (const f of found) fail(`${lang} decided ${c}: ${name}: ${f}`);
          // What the browser keeps after a full run: the language switched both ways and the theme toggled.
          if (c === CHOICES[2]) {
            await page.click(`.lang-option[data-lang="${lang === "en" ? "de" : "en"}"]`);
            await page.click(`.lang-option[data-lang="${lang}"]`);
            const kept = await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage), cookie: document.cookie }));
            const p = storedKeyProblems(kept, { prefix: "dr" });
            if (p.length) fail(`${lang}: storage after a full run: ${p.join("; ")}`);
          }
          await ctx.close();
        }
      }
      if (screens !== 16) fail(`${screens} screens checked, not 16`);
      else if (!problems.length) console.log("16 screens (5 steps and 3 decisions, 2 languages) pass Vici's exhibit, count, panel, provisional, writing, short-form, record-id, advance and byline checks; storage keeps only Vici's keys and dr.lang; 8 controls caught.");
    } finally { await server.close(); await browser.close(); }
  },
  // G10: the prototype's own suites, every one, with Vici and release 1.0.0 required.
  async suites() {
    const r = run(["tests/run-all.mjs", "--require-vici", "--require-legacy"], { timeout: 60 * 60 * 1000 });
    const summary = r.out.slice(r.out.lastIndexOf("=== Summary ==="));
    const ids = [...read("tests/run-all.mjs").matchAll(/\bid: "([\w-]+)"/g)].map((m) => m[1]);
    if (ids.length < 18) fail(`only ${ids.length} suites listed`);
    for (const id of ids) if (!new RegExp(`^PASS  ${id}\\b`, "m").test(summary)) fail(`suite ${id} did not pass: ${tail(r.out)}`);
    if (r.code !== 0) fail(`run-all exited ${r.code}`);
  },
  // G11: no test file or suite of the base commit is gone, and the branch adds no skip.
  async "tests-kept"() {
    let baseFiles = [];
    let baseIds = [];
    try {
      baseFiles = execFileSync("git", ["-C", ROOT, "ls-tree", "-r", "--name-only", BASE, "tests/"], { encoding: "utf8" }).split("\n").filter((f) => f.endsWith(".mjs"));
      baseIds = [...execFileSync("git", ["-C", ROOT, "show", `${BASE}:tests/run-all.mjs`], { encoding: "utf8" }).matchAll(/\bid: "([\w-]+)"/g)].map((m) => m[1]);
    } catch (e) { fail(`cannot read the base commit ${BASE}: ${e.message}`); return; }
    if (baseFiles.length < 15 || baseIds.length < 15) fail(`the base shows ${baseFiles.length} test files and ${baseIds.length} suites, too few to be real`);
    for (const f of baseFiles) if (!existsSync(path.join(ROOT, f))) fail(`${f} of the base is gone`);
    const ids = [...read("tests/run-all.mjs").matchAll(/\bid: "([\w-]+)"/g)].map((m) => m[1]);
    for (const id of baseIds) if (!ids.includes(id)) fail(`suite ${id} of the base no longer runs`);
    // Every check line of the base still has a check line in its file: counted per file, none fewer.
    const count = (text) => (text.match(/\bcheck\(/g) || []).length;
    for (const f of baseFiles) {
      if (!existsSync(path.join(ROOT, f))) continue;
      const was = count(execFileSync("git", ["-C", ROOT, "show", `${BASE}:${f}`], { encoding: "utf8" }));
      const now = count(read(f));
      if (now < was) fail(`${f}: ${now} checks, the base had ${was}`);
    }
    const diff = execFileSync("git", ["-C", ROOT, "diff", BASE, "--", "tests/", ".github/"], { encoding: "utf8" });
    const added = diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
    const skips = added.filter((l) => /\.skip\(|\bit\.only\(|\bxit\(|process\.exit\(0\)\s*;?\s*\/\/\s*skip|continue-on-error:\s*true|if:\s*false/.test(l));
    if (skips.length) fail(`the branch adds a skip: ${skips.slice(0, 3).join(" | ")}`);
  },
  // G12: the page icon is the card's icon on Victor's website: filter, in the band, the loading screen and the favicon.
  async icon() {
    let card = "";
    const vip = path.resolve(process.env.VIP_DIR || path.join(ROOT, "..", "VIP"), "data", "prototypes.js");
    if (existsSync(vip)) card = readFileSync(vip, "utf8");
    else fail("the website's cards could not be read (VIP_DIR or ../VIP)");
    if (card) {
      const at = card.indexOf('name: "Duty Radar"');
      const entry = at < 0 ? "" : card.slice(at, card.indexOf("\n  }", at));
      const icon = (entry.match(/\bicon:\s*["']([\w-]+)["']/) || [])[1];
      if (icon !== "filter") fail(`the website's card shows the icon ${icon || "(none found)"}, not filter`);
    }
    const html = read("index.html");
    if (!/vc-header__brand[^>]*>\s*<span class="vc-icon vc-icon--filter"/.test(html)) fail("the band does not show the filter icon");
    if (!/id="boot"[\s\S]{0,600}vc-icon--filter/.test(html)) fail("the loading screen does not show the filter icon");
    if (!/<link rel="icon" href="favicon\.svg"/.test(html)) fail("the page does not link favicon.svg");
    const sprite = readFileSync(path.join(ROOT, "vici", "dist", "vici.min.css"), "utf8");
    if (!/vc-icon--filter/.test(sprite)) fail("Vici 2.0 has no filter icon");
    if (!/<path d="M3\.5 4\.5 H20\.5 L14 12 V18\.5 L10 20\.5 V12 Z"/.test(read("favicon.svg"))) fail("favicon.svg is not the filter");
  },
  // G13: the documents and the page name 3.0.0 and describe the 2.0 screen, with nothing that moves on by itself.
  async docs() {
    const docs = { "README.md": read("README.md"), "DESIGN.md": read("DESIGN.md"), "DEMO_SCRIPT.md": read("DEMO_SCRIPT.md") };
    for (const [f, text] of Object.entries(docs)) {
      const walk = text.split("\n").filter((l) => /\bautoplay\b|\bauto-play\b|\bcountdown\b|Space pauses|runs the agent to the next step|after a Pause|\bPlay\b(?! button)/i.test(l) && !/nothing left to pause|no Play or Pause|Pause is gone/i.test(l));
      if (walk.length) fail(`${f} still describes a walk that moves on by itself: ${walk[0].slice(0, 100)}`);
      if (/hexagon(?!\.mjs)|lilac/i.test(text)) fail(`${f} still names a 1.x shape or colour`);
    }
    for (const f of ["README.md", "DESIGN.md"]) if (!/\b3\.0\.0\b/.test(docs[f])) fail(`${f} does not name version 3.0.0`);
    if (!/exhibit/i.test(docs["README.md"]) || !/exhibit/i.test(docs["DESIGN.md"])) fail("README.md and DESIGN.md do not describe the exhibit");
    if (!/Version 3\.0\.0/.test(read("index.html"))) fail("the page's foot does not say Version 3.0.0");
    if (!/Nothing moves on by itself/.test(docs["DEMO_SCRIPT.md"])) fail("DEMO_SCRIPT.md does not say that nothing moves on by itself");
    const r = run(["tests/docs.mjs"]);
    if (r.code !== 0) fail(`tests/docs.mjs: ${tail(r.out)}`);
  },
  // G14: the pull request's screenshots: every step at three sizes, both themes, both languages, and the before.
  async shots() {
    const dir = path.join(ROOT, "history", "shots");
    const have = existsSync(dir) ? new Set(readdirSync(dir)) : new Set();
    let n = 0;
    for (const size of ["1920x1080", "1280x720", "375"]) for (const theme of ["light", "dark"]) for (const lang of LANGS) for (const view of [...STEPS, "decided"]) {
      const f = `after-${size}-${theme}-${lang}-${view}.jpg`;
      n += 1;
      if (!have.has(f)) fail(`history/shots/${f} is missing`);
      else if (statSync(path.join(dir, f)).size < 8000) fail(`history/shots/${f} is too small to be a screenshot`);
    }
    for (const theme of ["light", "dark"]) for (const lang of LANGS) if (!have.has(`before-1280x720-${theme}-${lang}-step1.png`)) fail(`history/shots/before-1280x720-${theme}-${lang}-step1.png is missing`);
    if (n !== 72) fail(`${n} views, not 72`);
  }
};

const name = process.argv[2];
if (!GATES[name]) {
  console.error(`Usage: node history/gates.mjs <${Object.keys(GATES).join("|")}>`);
  process.exit(2);
}
await GATES[name]();
if (problems.length) {
  console.log(`GATE ${name} FAILED`);
  for (const p of problems.slice(0, Number(process.env.GATE_SHOW) || 40)) console.log(`  - ${p}`);
  process.exit(1);
}
console.log(`GATE ${name} OK`);

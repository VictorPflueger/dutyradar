// What opens beside the story, in Chromium: the law map in words, the lists behind every count, the links
// between map and story, the comparison, the derivation and who carries the duty (DR-02 to DR-07).
//   names       DR-02: every law's name in words on the map, visible, in both languages, at 1280 × 720 and
//               1920 × 1080, never cut, never ellipsed, never only in a title attribute
//   legend      DR-02: the legend says the unit and every encoding in words; the topics read as topic
//               areas with their size; the first step says how the 31 laws were chosen
//   lists       DR-03: each law's list holds as many duties as the map shows; the cluster list has 48 rows
//               holding 203 duties, the priced one first; each type filter's count equals its rung and
//               filters to that many
//   keys        DR-03: a count opens its list by click and by Enter; Esc closes it and focus returns to it
//   links       DR-04: at step 3 the story's "48 clusters" highlights exactly the laws with duties in clusters
//               and opens the cluster list; the cluster's name highlights exactly its two laws
//   tile-story  DR-04: selecting a law tells in the story how it relates to the step, in both languages
//   compare     DR-05, A3: first the five criteria a cut must meet, each with its status in words (shown,
//               assumed, open; the person's approval shown once decided), the binding one quoting § 1
//               HdlDlStatG; then both laws' scope sections, A and B as on the map and in the story, and
//               whether the same businesses are shown or assumed; at the options one line sums the
//               criteria up and opens them; in both languages
//   derive      DR-06: the key figure and each option open their derivation: every input with its kind and
//               source, the five activities, the 12 minutes, the arithmetic, the rounding, the sensitivity;
//               keeping both opens its own panel, 0 € and why it needs a decision
//   chain       A2: step 1 shows the chain from laws to duty types without a click, its counts the data's, each
//               opening its rung on the ladder, marked and in view; the law list's head adds only the date
//   target      A2, E3: the official targets with their sources and one sentence on what the radar counts,
//               its counts opening what they count
//   auskunft    A2: where the law text says "Auskunftspflicht", at step 3 and in the comparison, one line says
//               why the radar counts it as a reporting duty
//   clusters    A3: the cluster list says a cluster is no list of cuts, states the five rules, shows every
//               duty of every cluster with all its items, the shared ones marked, and filters to those
//               sharing more than master data; the ladder's clusters rung states the same rules
//   step3       A3, E4: the funnel of counts at step 3, each opening what it counts; one cluster, A and B,
//               why this one and the others not priced; no "most promising" on any step; the key figures
//               named as E4 says
//   options     A4: each option names its rulebook or register and who acts at its bar, its amount opens
//               it, "keep both" included; each option's panel begins with what happens, an example, the
//               duties with their sections, the rulebook or register, who acts and what is assumed or open;
//               the merge's draft and the register's name carry a note to check, at the option and in the
//               dossier
//   kpis        DR-06: "up to" before the relief at stake while the overlap is assumed, the assumption marked
//               where it is used, in both languages
//   affected    DR-07: who carries the duty and how many, at steps 3 to 5, equal to the data, and moved by a
//               decision only where the engines move it
//   addressees  DR-07: every duty in the lists shows its addressee and, where run R1 gave one, its
//               population with size and kind
// Usage: NODE_PATH="$(npm root -g)" node tests/panels.mjs [case …]
import path from "node:path";
import { APP_ROOT, launchBrowser, serveStatic, wanted, outDir, openPage, ONLY } from "./lib/harness.mjs";
import { D, I, S, X, F, W, LANGS, NAME, norm, checks, atStep, openFrom, panelState, closePanel, mapState } from "./lib/app.mjs";

const { check, finish } = checks();
const out = await outDir("panels");
const server = await serveStatic(APP_ROOT, 8471);
const browser = await launchBrowser();
const open = (lang, size = [1280, 720], theme = "light") => openPage(browser, server.base, `?guide=0&lang=${lang}`, { width: size[0], height: size[1], theme });
const CASES = ["names", "legend", "lists", "keys", "links", "tile-story", "compare", "derive", "kpis", "affected", "addressees", "chain", "target", "auskunft", "clusters", "step3", "options"];
const ran = [];
const fmt = (x, lang) => new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB").format(x);
const twiceLaws = D.norms.filter((n) => n.clustered > 0).map((n) => n.id).sort();
const pairLaws = D.cluster.members.map((m) => m.norm).sort();
const errorsSeen = [];

try {
  // ---- names -----------------------------------------------------------------------------------------------
  if (wanted("names")) {
    ran.push("names");
    for (const size of [[1280, 720], [1920, 1080]]) {
      for (const lang of LANGS) {
        const { page, ctx, errors } = await open(lang, size);
        const problems = [];
        for (const step of [0, 2]) {
          await atStep(page, step);
          await page.waitForTimeout(300);
          const rows = await page.evaluate(() => {
            const stage = document.querySelector(".stage").getBoundingClientRect();
            return [...document.querySelectorAll("#lawmap button.law")].map((b) => {
              const name = b.querySelector(".law-name");
              const r = name.getBoundingClientRect();
              const cs = getComputedStyle(name);
              const titled = [b, ...b.querySelectorAll("*")].some((el) => el.hasAttribute("title"));
              return { id: b.dataset.id, text: name.textContent.replace(/­/g, "").trim(), w: r.width, h: r.height, inside: r.left >= stage.left - 0.5 && r.right <= stage.right + 0.5 && r.top >= stage.top - 0.5 && r.bottom <= stage.bottom + 0.5 && r.bottom <= innerHeight + 0.5, over: name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1, ellipsis: cs.textOverflow === "ellipsis", hidden: cs.visibility !== "visible" || Number(cs.opacity) < 0.5 || cs.display === "none", titled };
            });
          });
          if (rows.length !== 31) problems.push(`step ${step + 1}: ${rows.length} laws on the map`);
          for (const r of rows) {
            const want = S.plain(S.lawName(r.id, lang));
            if (r.text !== want) problems.push(`${r.id}: "${r.text}" ≠ "${want}"`);
            if (!r.w || !r.h || r.hidden || !r.inside) problems.push(`${r.id}: name not visible on the screen`);
            if (r.over || r.ellipsis) problems.push(`${r.id}: name cut`);
            if (r.titled) problems.push(`${r.id}: a title attribute`);
          }
        }
        await page.screenshot({ path: path.join(out, `names-${size[0]}-${lang}.png`) });
        check(!problems.length && !errors.length, `names: ${size[0]} × ${size[1]}, ${NAME[lang]}: all 31 laws named in words on the map, visible, uncut, with no title attribute${problems.length ? `; ${[...new Set(problems)].slice(0, 6).join("; ")}` : ""}${errors.length ? `; errors: ${errors.join("; ")}` : ""}`);
        errorsSeen.push(...errors);
        await ctx.close();
      }
    }
  }

  // ---- legend ----------------------------------------------------------------------------------------------
  if (wanted("legend")) {
    ran.push("legend");
    for (const lang of LANGS) {
      const { page, ctx } = await open(lang);
      const legend = async () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#legend li[data-item]")].filter((li) => li.getClientRects().length).map((li) => [li.dataset.item, li.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim()])));
      await atStep(page, 0);
      const first = { legend: await legend(), story: norm(await page.textContent("#story-text")), topics: await page.$$eval(".topic-name", (els) => els.map((e) => e.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim())) };
      await atStep(page, 2);
      const third = await legend();
      const unit = lang === "de" ? /Pflichten/ : /duties/i;
      const words = lang === "de"
        ? { bar: /Balken/, twice: /Bündel/, dim: /blass/, pick: /\bA\b.*\bB\b/, unread: /nicht gelesen|noch nicht/ }
        : { bar: /\bbar\b/, twice: /cluster/, dim: /pale/, pick: /\bA\b.*\bB\b/, unread: /not read/ };
      const missing = [];
      if (!unit.test(first.legend.unit || "") || !unit.test(third.unit || "")) missing.push("unit");
      for (const k of ["bar", "twice", "dim", "pick"]) if (!words[k].test(third[k] || "")) missing.push(k);
      if (!words.unread.test(first.legend.unread || "")) missing.push("unread");
      check(!missing.length, `legend: ${NAME[lang]}: the unit and every encoding in words (${Object.keys(third).join(", ")}; at the start ${Object.keys(first.legend).join(", ")})${missing.length ? `; missing: ${missing.join(", ")}` : ""}`);
      const topicWant = D.families.map((f) => (lang === "de" ? `Thema: ${S.TOPICS[f.id][1]} · ${fmt(f.norms.length, lang)} ${f.norms.length === 1 ? "Vorschrift" : "Vorschriften"}` : `Topic: ${S.TOPICS[f.id][0]} · ${fmt(f.norms.length, lang)} ${f.norms.length === 1 ? "law" : "laws"}`));
      check(JSON.stringify([...first.topics].sort()) === JSON.stringify([...topicWant].sort()), `legend: ${NAME[lang]}: the groups read as topic areas with their size (${first.topics.join(" | ")})`);
      const chosen = lang === "de" ? [/von Hand/, /fünf Themen/, /liest jeden Satz/] : [/chosen by hand/, /five topic areas/, /reads every sentence/];
      check(chosen.every((re) => re.test(first.story)) && !/(found|fand|findet) (the|die) (31|laws|Vorschriften)/i.test(first.story), `legend: ${NAME[lang]}: the first step says how the 31 laws were chosen and that the agent reads every sentence, not that it found them`);
      await ctx.close();
    }
  }

  // ---- lists -----------------------------------------------------------------------------------------------
  if (wanted("lists")) {
    ran.push("lists");
    const { page, ctx, errors } = await open("en");
    await atStep(page, 2);
    const shown = (await mapState(page)).shown;
    const off = [];
    for (const n of D.norms) {
      const p = await openFrom(page, `#lawmap button.law[data-id="${n.id}"]`);
      if (p.kind !== `law:${n.id}` || p.duties.length !== Number(shown[n.id].duties) || p.duties.length !== n.duties) off.push(`${n.id}: shows ${shown[n.id].duties}, lists ${p.duties.length} (${p.kind})`);
      if (n.id === "preisstatg") await page.screenshot({ path: path.join(out, "list-price-statistics.png") });
      await closePanel(page);
    }
    check(!off.length, `lists: for each of the 31 laws its list holds as many duties as the map shows${off.length ? `; off: ${off.slice(0, 5).join("; ")}` : ""}`);
    const cl = await openFrom(page, '#story-text button.count[data-open="clusters"]');
    const members = cl.clusters.reduce((a, c) => a + c.members, 0);
    check(cl.kind === "clusters" && cl.clusters.length === 48 && members === 203 && cl.clusters[0].priced && cl.clusters.filter((c) => c.priced).length === 1, `lists: the cluster list has ${cl.clusters.length} rows holding ${members} duties, the priced one first`);
    const notPriced = cl.clusters.filter((c) => !c.priced && !/not priced in this run/.test(c.text));
    check(!notPriced.length, `lists: every cluster nobody priced says "not priced in this run"${notPriced.length ? ` (${notPriced.length} don't)` : ""}`);
    await page.screenshot({ path: path.join(out, "list-clusters.png") });
    await closePanel(page);
    // The type filters of the duty list against the rungs of the ladder.
    await atStep(page, 1);
    const all = await openFrom(page, '#story-text button.count[data-open="duties"]');
    const rungs = Object.fromEntries(X.explain(F, "en").ladder.flatMap((r) => r.sub || []).filter((s) => s.open.startsWith("duties:")).map((s) => [s.open.slice(7), s.value]));
    const typeFilters = all.filters.filter((f) => f.id.startsWith("type:"));
    const filterOff = [];
    for (const f of typeFilters) {
      const t = f.id.slice(5);
      if (f.count !== rungs[t]) filterOff.push(`${t}: filter ${f.count}, rung ${rungs[t]}`);
      await page.click(`#panel button.filter[data-filter="${f.id}"]`);
      await page.waitForTimeout(60);
      const n = (await panelState(page)).duties.length;
      if (n !== f.count) filterOff.push(`${t}: filters to ${n}`);
      await page.click(`#panel button.filter[data-filter="${f.id}"]`);
    }
    check(all.duties.length === 745 && typeFilters.length === 6 && !filterOff.length, `lists: the ${all.duties.length} duties filter by type, and each filter's count equals its rung (${typeFilters.map((f) => `${f.id.slice(5, 9).toLowerCase()} ${f.count}`).join(", ")})${filterOff.length ? `; off: ${filterOff.join("; ")}` : ""}`);
    check(all.filters.some((f) => f.id === "addressee:wirtschaft") && all.filters.some((f) => f.id === "addressee:verwaltung") && await page.$("#panel select.filter-law") !== null, "lists: the duty list also filters by addressee and by law");
    await closePanel(page);
    const discarded = await openFrom(page, '#story-text button.count[data-open="discarded"]');
    check(discarded.kind === "discarded" && discarded.discarded.length === D.totals.rejected, `lists: the ${discarded.discarded.length} discarded sentences open from their count`);
    await closePanel(page);
    errorsSeen.push(...errors);
    await ctx.close();
  }

  // ---- keys ------------------------------------------------------------------------------------------------
  if (wanted("keys")) {
    ran.push("keys");
    const { page, ctx, errors } = await open("en");
    await atStep(page, 1);
    const sel = '#story-text button.count[data-open="duties"]';
    const byKey = await openFrom(page, sel, { key: true });
    const inside = await page.evaluate(() => document.getElementById("panel").contains(document.activeElement));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    const after = await page.evaluate((s) => ({ open: document.getElementById("panel").open, back: document.activeElement === document.querySelector(s) }), sel);
    check(byKey.kind === "duties" && inside && !after.open && after.back, `keys: Enter on "${W.en.n(F.duties)} duties" opens the list with focus inside; Esc closes it and focus returns to the count`);
    const byClick = await openFrom(page, sel);
    await page.click("#panel-close");
    await page.waitForTimeout(100);
    const closed = await page.evaluate((s) => ({ open: document.getElementById("panel").open, back: document.activeElement === document.querySelector(s) }), sel);
    check(byClick.kind === "duties" && !closed.open && closed.back, "keys: a click opens it too, and the close button gives focus back to the count");
    await atStep(page, 2);
    const law = '#lawmap button.law[data-id="milog"]';
    const fromMap = await openFrom(page, law, { key: true });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    check(fromMap.kind === "law:milog" && await page.evaluate((s) => document.activeElement === document.querySelector(s), law), "keys: Enter on a law on the map opens its duties; Esc returns focus to the law");
    const tile = await openFrom(page, "#kpi-stake", { key: true });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    check(tile.kind === "derive:merge" && await page.evaluate(() => document.activeElement?.id === "kpi-stake"), "keys: Enter on Relief at stake a year opens its derivation; Esc returns focus to the tile");
    const counts = await page.evaluate(() => [...document.querySelectorAll("button.count, button.kpi, button.law")].filter((b) => b.getClientRects().length).every((b) => b.tagName === "BUTTON" && b.type === "button" && !b.disabled && b.dataset.open));
    check(counts, "keys: every count is a button that says what it opens (data-open)");
    errorsSeen.push(...errors);
    await ctx.close();
  }

  // ---- links -----------------------------------------------------------------------------------------------
  if (wanted("links")) {
    ran.push("links");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 2);
      const forty = await page.$$eval('#story-text button.count[data-open="clusters"]', (bs) => bs.map((b) => b.textContent));
      const p = await openFrom(page, '#story-text button.count[data-open="clusters"]');
      const hl = (await mapState(page)).hl;
      check(p.kind === "clusters" && JSON.stringify(hl) === JSON.stringify(twiceLaws), `links: ${NAME[lang]}: "${forty[0]}" in the story opens the cluster list and highlights exactly the ${twiceLaws.length} laws with duties in clusters (${hl.length} highlighted)`);
      await closePanel(page);
      const cleared = (await mapState(page)).hl;
      const name = await openFrom(page, '#agent-text button.count[data-open="compare"]');
      const pair = (await mapState(page)).hl;
      check(!cleared.length && name.kind === "compare" && JSON.stringify(pair) === JSON.stringify(pairLaws), `links: ${NAME[lang]}: the cluster's name highlights exactly its two laws (${pair.join(", ")}) and opens their comparison; closing a list clears the highlight`);
      await closePanel(page);
      const marks = await page.evaluate(() => ({ map: Object.fromEntries([...document.querySelectorAll("#lawmap button.law[data-pick]")].filter((b) => b.dataset.pick).map((b) => [b.dataset.id, b.querySelector(".law-pair").textContent.trim()])), story: [...document.querySelectorAll("#evidence .pair-mark")].map((m) => m.textContent.trim()) }));
      const sorted = (o) => JSON.stringify(Object.entries(o).sort());
      check(sorted(marks.map) === sorted(S.words(F, lang).pair) && marks.story.join() === "A,B", `links: ${NAME[lang]}: at step 3 the two laws carry A and B on the map and in the story (${Object.entries(marks.map).map(([k, v]) => `${v} ${k}`).join(", ")})`);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- tile-story ------------------------------------------------------------------------------------------
  if (wanted("tile-story")) {
    ran.push("tile-story");
    const { page, ctx, errors } = await open("en");
    const off = [];
    for (const [step, id] of [[0, "preisstatg"], [1, "preisstatg"], [2, "preisstatg"], [2, "hdldlstatg"], [3, "gewo"]]) {
      await atStep(page, step);
      await page.click(`#lawmap button.law[data-id="${id}"]`);
      await page.waitForFunction(() => document.getElementById("panel").dataset.ready === "true");
      await closePanel(page);
      const norm0 = D.norms.find((n) => n.id === id);
      const en = norm(await page.textContent("#law-line"));
      const selected = (await mapState(page)).selected;
      await page.evaluate(() => window.dutyRadar.setLang("de"));
      await page.waitForTimeout(80);
      const de = norm(await page.textContent("#law-line"));
      await page.evaluate(() => window.dutyRadar.setLang("en"));
      if (en !== norm(W.en.relation(norm0, step)) || de !== norm(W.de.relation(norm0, step)) || selected.join() !== id) off.push(`step ${step + 1}, ${id}: "${en}" | "${de}" | ${selected.join()}`);
    }
    check(!off.length, `tile-story: selecting a law marks it and tells in the story how it relates to the step, in English and German${off.length ? `; off: ${off.join(" || ")}` : ""}`);
    errorsSeen.push(...errors);
    await ctx.close();
  }

  // ---- compare ---------------------------------------------------------------------------------------------
  if (wanted("compare")) {
    ran.push("compare");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 2);
      const p = await openFrom(page, "#compare-open");
      const c = await page.evaluate(() => {
        const t = document.querySelector("#panel table.compare");
        const links = (row) => [...t.querySelectorAll(`tr[data-row="${row}"] a`)].map((a) => a.getAttribute("href"));
        return {
          heads: [...t.querySelectorAll("thead th[data-pair]")].map((th) => ({ pair: th.dataset.pair, text: th.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() })),
          who: links("who"), rows: [...t.querySelectorAll("tbody tr[data-row]")].map((r) => r.dataset.row),
          quotes: [...t.querySelectorAll("blockquote[data-quote]")].map((q) => ({ id: q.dataset.quote, text: q.querySelector(".quote-text").textContent })),
          verdict: t.querySelector('tr[data-row="law"]')?.textContent.replace(/\s+/g, " ").trim() || ""
        };
      });
      const want = S.words(F, lang).pair;
      const headsOk = c.heads.length === 2 && c.heads.every((h) => want[D.cluster.members.find((m) => h.text.includes(S.plain(S.lawName(m.norm, lang))))?.norm] === h.pair);
      check(p.kind === "compare" && headsOk, `compare: ${NAME[lang]}: two columns, A and B, named as on the map (${c.heads.map((h) => `${h.pair} ${h.text}`).join(" | ")})`);
      check(c.who.some((h) => h.endsWith("hdldlstatg/__3.html")) && c.who.some((h) => h.endsWith("prodgewstatg/__1.html")) && c.who.some((h) => h.endsWith("prodgewstatg/__2.html")), `compare: ${NAME[lang]}: who must report, from the scope sections of both laws (${c.who.map((h) => h.split("/").slice(-2).join("/")).join(", ")})`);
      check(["who", "what", "when", "whom", "agent", "law", "model", "duty", "auskunft"].every((r) => c.rows.includes(r)), `compare: ${NAME[lang]}: who, what, how often, to whom, the agent's reading, what the law text shows, how the items are counted, the duty and why it is a reporting duty (${c.rows.join(", ")})`);
      // A3: before the table, the criteria a cut must meet, each with what is known of it now.
      const crit = await page.evaluate(() => [...document.querySelectorAll("#panel ol.criteria > li")].map((li) => ({ id: li.dataset.criterion, status: li.dataset.status, label: li.querySelector(".status")?.textContent.trim(), quote: li.querySelector("blockquote[data-quote]")?.dataset.quote || null, first: !!li.closest("#panel-body") && li.compareDocumentPosition(document.querySelector("#panel table.compare")) === Node.DOCUMENT_POSITION_FOLLOWING })));
      const STATUS = { units: "assumed", unit: "open", items: "open", binding: "open", person: "open" };
      const LABEL = lang === "de" ? { shown: "belegt", assumed: "angenommen", open: "offen" } : { shown: "shown", assumed: "assumed", open: "open" };
      check(crit.length === 5 && crit.every((k) => STATUS[k.id] === k.status && LABEL[k.status] === k.label && k.first) && crit.find((k) => k.id === "binding")?.quote === "a-purpose", `compare: ${NAME[lang]}: first the five criteria a cut must meet, each with its status in words (${crit.map((k) => `${k.id} ${k.label}`).join(", ")}); the binding one quotes § 1 HdlDlStatG`);
      await closePanel(page);
      // Once a person has decided, the criterion of the approval is shown; the ladder's priced rung opens it.
      await atStep(page, 4, "merge");
      await openFrom(page, "#ladder-open");
      await page.click('#panel .rung[data-rung="priced"] button.count[data-open="compare"]');
      await page.waitForFunction(() => document.getElementById("panel").dataset.kind === "compare" && document.getElementById("panel").dataset.ready === "true");
      const after = await page.evaluate(() => document.querySelector('#panel ol.criteria > li[data-criterion="person"]')?.dataset.status);
      check(after === "shown", `compare: ${NAME[lang]}: after the merge is approved, the approval by a person reads ${LABEL[after] || after}`);
      await closePanel(page);
      // At the options one line sums the criteria up; its count opens them.
      await atStep(page, 3);
      const line = norm(await page.textContent("#evidence .opt-checked"));
      const sum = await openFrom(page, '#evidence .opt-checked button.count[data-open="compare"]');
      check(line === norm(S.asText(W[lang].evidence.checked(null))) && sum.kind === "compare", `compare: ${NAME[lang]}: at the options "${line}", whose count opens the criteria`);
      await closePanel(page);
      await atStep(page, 2);
      await openFrom(page, "#compare-open");
      const quotes = Object.values(D.compare).flatMap((x) => [...x.who, ...x.what, ...x.when, ...x.whom, x.duty]);
      const wrong = c.quotes.filter((q) => { const d = quotes.find((x) => x.id === q.id); return !d || q.text !== d.text; });
      check(c.quotes.length >= 8 && !wrong.length, `compare: ${NAME[lang]}: ${c.quotes.length} quotes, each the law's text as data/story.js holds it${wrong.length ? `; off: ${wrong.map((q) => q.id).join(", ")}` : ""}`);
      const say = lang === "de" ? /angenommen, nicht belegt/ : /assumed, not proven/;
      check(say.test(c.verdict), `compare: ${NAME[lang]}: says plainly that the same businesses are assumed, not proven ("${c.verdict.slice(0, 90)}…")`);
      await page.screenshot({ path: path.join(out, `compare-${lang}.png`) });
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- derive ----------------------------------------------------------------------------------------------
  if (wanted("derive")) {
    ran.push("derive");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      const off = [];
      for (const [step, sel, type] of [[0, "#kpi-stake", "merge"], [3, '#evidence .opt[data-type="merge"] button[data-open]', "merge"], [3, '#evidence .opt[data-type="register_retrieval"] button[data-open]', "register_retrieval"]]) {
        await atStep(page, step);
        const p = await openFrom(page, sel);
        if (p.kind !== `derive:${type}`) { off.push(`${sel} opens ${p.kind}`); await closePanel(page); continue; }
        const d = X.explain(F, lang).derive(type);
        const shown = await page.evaluate(() => {
          const t = (el) => (el ? el.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : "");
          const panel = document.getElementById("panel");
          return {
            inputs: [...panel.querySelectorAll("tr[data-input]")].map((r) => ({ id: r.dataset.input, kind: r.querySelector("[data-kind]")?.dataset.kind, text: t(r), source: t(r.querySelector(".input-source")) })),
            parts: [...panel.querySelectorAll("ol.parts li")].map(t), merged: t(panel.querySelector(".merged")), steps: [...panel.querySelectorAll("ol.steps li")].map(t), rounding: t(panel.querySelector(".rounding")), sens: [...panel.querySelectorAll("table.sensitivity tbody tr")].map(t), formula: t(panel.querySelector(".formula"))
          };
        });
        for (const x of d.inputs) {
          const row = shown.inputs.find((r) => r.id === x.id);
          if (!row) off.push(`${type}: no row for ${x.id}`);
          else if (row.kind !== x.kind || !row.source || !row.text.includes(norm(x.value))) off.push(`${type}: ${x.id} shows "${row.text.slice(0, 60)}"`);
        }
        if (shown.formula !== norm(d.formula)) off.push(`${type}: formula`);
        if (shown.steps.join(" | ") !== d.steps.map(norm).join(" | ")) off.push(`${type}: arithmetic`);
        if (shown.rounding !== norm(d.rounding)) off.push(`${type}: rounding`);
        if (type === "merge" && (shown.parts.length !== 5 || !shown.merged || shown.sens.length !== 4)) off.push(`${type}: activities ${shown.parts.length}, merged "${shown.merged}", sensitivity ${shown.sens.length}`);
        if (step === 3 && type === "merge") await page.screenshot({ path: path.join(out, `derive-${lang}.png`) });
        await closePanel(page);
      }
      check(!off.length, `derive: ${NAME[lang]}: the key figure and both options open their derivation with every input, its kind and source, the five activities, the 12 minutes, the arithmetic, the rounding and the sensitivity${off.length ? `; off: ${off.slice(0, 6).join("; ")}` : ""}`);
      // Keeping both is an option too: its 0 € opens why it brings nothing and still needs a decision (A4, K9).
      await atStep(page, 3);
      const keep = await openFrom(page, '#evidence .opt[data-type="keep"] button[data-open]');
      const why = lang === "de" ? /Eckpunkten.*Berichtsentlastungsgesetz.*Beweislast.*1\. Januar 2028/ : /key points.*reporting relief act.*burden of proof.*1 January 2028/;
      check(keep.kind === "derive:keep" && keep.title === norm(X.explain(F, lang).title.derive("keep")[0]) && why.test(keep.body) && /§ 1/.test(keep.body), `derive: ${NAME[lang]}: "${keep.title}" opens why keeping both brings nothing and still needs a reason`);
      await closePanel(page);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- kpis ------------------------------------------------------------------------------------------------
  if (wanted("kpis")) {
    ran.push("kpis");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      const w = W[lang];
      const upTo = lang === "de" ? "bis zu" : "up to";
      const assumed = lang === "de" ? /angenommen|Annahme/ : /assumed/;
      const off = [];
      const tile = () => page.evaluate(() => { const t = document.getElementById("kpi-stake"); const pre = t.querySelector(".kpi-pre"); return { pre: pre && pre.getClientRects().length ? pre.textContent.trim() : "", main: [...t.querySelector(".vc-stat__value").childNodes].filter((c) => !(c.nodeType === 1 && /vc-stat__(unit|was)/.test(c.className))).map((c) => c.textContent).join(""), note: t.querySelector(".kpi-note").textContent.replace(/\s+/g, " ").trim() }; });
      for (const [step, decision] of [[0, null], [1, null], [2, null], [3, null], [4, null], [4, "keep"], [4, "merge"], [4, "register_retrieval"]]) {
        await atStep(page, step, decision);
        const t = await tile();
        const k = S.kpisAt(F, step, decision);
        // "Up to" until a decision; any decision closes what was at stake, keeping both too (owner's choice, 2.3.0).
        if (decision ? t.pre : t.pre !== upTo) off.push(`${step + 1}${decision ? ` ${decision}` : ""}: before the value "${t.pre}"`);
        if (norm(t.main) !== norm(w.money(k.stake.value))) off.push(`${step + 1}: value ${t.main}`);
        // Until a decision the note marks the assumption; after one it says what was decided.
        if (!decision && (!assumed.test(t.note) || !t.note.includes(fmt(F.businesses, lang)))) off.push(`${step + 1}: note "${t.note}" marks no assumption`);
      }
      await atStep(page, 3);
      const merge = norm(await page.textContent('#evidence .opt[data-type="merge"]'));
      if (!merge.includes(upTo)) off.push(`the merge option doesn't say ${upTo}`);
      const title = norm(await page.textContent("#story-title"));
      if (!title.includes(upTo)) off.push(`step 4's title doesn't say ${upTo}`);
      // At the decision too, where the options are drawn compact.
      await atStep(page, 4);
      const atDecision = norm(await page.textContent('#evidence .opt[data-type="merge"]'));
      if (!atDecision.includes(upTo)) off.push(`at the decision the merge option doesn't say ${upTo}`);
      check(!off.length, `kpis: ${NAME[lang]}: "${upTo}" stands before the relief at stake while the overlap is assumed, the tile's note marks the assumption, and the merge and step 4 say "${upTo}" too${off.length ? `; off: ${off.join("; ")}` : ""}`);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }


  // ---- chain (A2) ------------------------------------------------------------------------------------------
  if (wanted("chain")) {
    ran.push("chain");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 0);
      const head = await page.evaluate(() => {
        const t = (el) => (el ? el.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : "");
        const h = document.getElementById("stage-title");
        const r = h.getBoundingClientRect();
        return { text: t(h), meta: t(document.getElementById("stage-meta")), opens: [...h.querySelectorAll("button.count")].map((b) => ({ open: b.dataset.open, text: t(b) })), seps: h.querySelectorAll(".chain-sep").length, visible: r.width > 0 && r.top >= 0 && r.bottom <= innerHeight };
      });
      const rungs = ["laws", "sections", "sentences", "duties", "types"];
      const counts = [F.laws, F.paragraphs, F.sentences, F.duties, Object.keys(D.totals.byType).length];
      const textOk = head.text === norm(S.asText(W[lang].evidence.stage)) && head.seps === 4 && head.opens.map((o) => o.open).join() === rungs.map((r) => `ladder:${r}`).join() && head.opens.every((o, i) => o.text.startsWith(fmt(counts[i], lang)));
      // Nothing twice: the law list's source line (Vici 2.0's exhibit source) adds the source and its date,
      // none of the chain's counts.
      const metaOk = head.meta === norm(S.asText(W[lang].screen.stageSource)) && head.meta.includes(S.asText(W[lang].evidence.meta).replace(/^(as of|Stand) /, "")) && !/\d{3}/.test(head.meta.replace(/\d{4}\.?$/, ""));
      check(textOk && metaOk && head.visible, `chain: ${NAME[lang]}: step 1 shows "${head.text}" without a click, each count a button to its rung; the law list's head adds only "${head.meta}"`);
      const off = [];
      for (const r of rungs) {
        const p = await openFrom(page, `#stage-title button.count[data-open="ladder:${r}"]`);
        const chosen = await page.evaluate(() => { const li = document.querySelector('#panel .rung[data-chosen="true"]'); const body = document.getElementById("panel-body").getBoundingClientRect(); const box = li?.getBoundingClientRect(); return li ? { id: li.dataset.rung, inView: box.top >= body.top - 1 && box.top < body.bottom - 20 } : null; });
        if (p.kind !== `ladder:${r}` || chosen?.id !== r || !chosen.inView) off.push(`${r}: ${p.kind}, chosen ${JSON.stringify(chosen)}`);
        if (r === "types") await page.screenshot({ path: path.join(out, `ladder-types-${lang}.png`) });
        await closePanel(page);
      }
      check(!off.length, `chain: ${NAME[lang]}: each count opens the ladder at its own rung, marked and in view${off.length ? `; off: ${off.join("; ")}` : ""}`);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- target (A2, E3) -------------------------------------------------------------------------------------
  if (wanted("target")) {
    ran.push("target");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 0);
      const t = await page.evaluate(() => {
        const box = document.querySelector("#evidence .ev-target");
        const tx = (el) => (el ? el.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : "");
        return box ? { rows: [...box.querySelectorAll(".target")].map((r) => ({ share: tx(r.querySelector(".target-share")), name: tx(r.querySelector(".target-name")), source: tx(r.querySelector(".target-source")), url: r.querySelector("a.target-source")?.getAttribute("href") })), counts: tx(box.querySelector(".target-counts")), opens: [...box.querySelectorAll(".target-counts button.count")].map((b) => b.dataset.open) } : null;
      });
      const admin = F.counts.types.MELDEPFLICHT.verwaltung;
      const rowsOk = t && t.rows.length === 2 && t.rows[0].share === "−⅓" && t.rows[1].share === "−⅓ · −½" && t.rows[0].url === S.SOURCES.agenda && t.rows[1].url === S.SOURCES.lights && t.rows.every((r) => r.name && r.source.length > 10) && (lang === "de" ? /Berichts- und Auskunftspflichten zulasten der Wirtschaft/ : /report or to give information/).test(t.rows[0].name);
      const nums = [F.reporting, F.target, F.documentation, F.docTarget, admin].map((x) => fmt(x, lang));
      const countsOk = t && nums.every((x) => t.counts.includes(x)) && t.opens.join() === "duties:MELDEPFLICHT,duties:DOKUMENTATIONSPFLICHT,duties:MELDEPFLICHT:verwaltung" && (lang === "de" ? /Auskünfte auf Verlangen/ : /on request/).test(t.counts);
      check(rowsOk && countsOk, `target: ${NAME[lang]}: the official targets with their sources (${t?.rows.map((r) => `${r.share} ${r.name}`).join(" | ")}) and one sentence on what the radar counts ("${t?.counts}")`);
      const p = await openFrom(page, '#evidence .target-counts button.count[data-open="duties:MELDEPFLICHT:verwaltung"]');
      check(p.duties.length === admin && p.filters.some((f) => f.id === "type:MELDEPFLICHT" && f.pressed) && p.filters.some((f) => f.id === "addressee:verwaltung" && f.pressed), `target: ${NAME[lang]}: "${nums[4]}" opens the ${p.duties.length} reporting duties of the administration, both filters pressed`);
      await closePanel(page);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- auskunft (A2) ---------------------------------------------------------------------------------------
  if (wanted("auskunft")) {
    ran.push("auskunft");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 2);
      // The law's word stands in <q>, whose quotation marks the browser draws: compared without them.
      const bare = (x) => norm(x).replace(/[„“”"]/g, "");
      const want = bare(S.asText(W[lang].evidence.auskunft));
      const s3 = await page.evaluate(() => ({ law: document.querySelector("#evidence .twin-text")?.textContent || "", gloss: (document.querySelector("#evidence .ev-twin .ev-gloss")?.textContent || "").replace(/­/g, "").replace(/\s+/g, " ").trim() }));
      await openFrom(page, "#compare-open");
      const cmp = await page.evaluate(() => ({ law: [...document.querySelectorAll("#panel .quote-text")].map((q) => q.textContent).join(" "), line: (document.querySelector('#panel tr[data-row="auskunft"]')?.textContent || "").replace(/­/g, "").replace(/\s+/g, " ").trim() }));
      const why = lang === "de" ? /Bund und Länder/ : /federal and state/;
      check(/Auskunftspflicht/.test(s3.law) && bare(s3.gloss).includes(want) && /Auskunftspflicht/.test(cmp.law) && bare(cmp.line) === want && why.test(want) && /§ 15 (of the Federal Statistics Act|Bundesstatistikgesetz)/.test(want), `auskunft: ${NAME[lang]}: where the law text says "Auskunftspflicht", at step 3 and in the comparison, one line says why the radar counts it as a reporting duty ("${want}")`);
      await closePanel(page);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- clusters (A3) ---------------------------------------------------------------------------------------
  if (wanted("clusters")) {
    ran.push("clusters");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 2);
      await openFrom(page, '#story-text button.count[data-open="clusters"]');
      const c = await page.evaluate(() => {
        const tx = (el) => (el ? el.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : "");
        const p = document.getElementById("panel");
        return {
          check: tx(p.querySelector(".panel-check")), rules: [...p.querySelectorAll("ol.rules li")].map(tx),
          clusters: [...p.querySelectorAll("li.cluster")].map((li) => ({ members: [...li.querySelectorAll("li.member")].map((m) => ({ id: m.dataset.id, items: [...m.querySelectorAll(".member-items .vc-tag")].map((t) => [tx(t), t.classList.contains("vc-tag--feature")]) })) })),
          filters: [...p.querySelectorAll("button.filter")].map((b) => ({ id: b.dataset.filter, count: Number(b.dataset.count) }))
        };
      });
      const L = X.explain(F, lang).lists;
      const off = [];
      I.clusters.forEach((cl, i) => {
        cl.duties.forEach((id, j) => {
          const d = I.duties.find((x) => x.id === id);
          const m = c.clusters[i]?.members[j];
          const want = d.items.map((it) => [norm(L.item(it)), cl.shared.includes(it)]);
          if (!m || m.id !== id || JSON.stringify(m.items) !== JSON.stringify(want)) off.push(`${cl.id} ${id}`);
        });
      });
      const core = I.clusters.filter((x) => x.shared.some((it) => it !== "unternehmensstammdaten")).length;
      const filtersOk = c.filters.find((f) => f.id === "shared:core")?.count === core && c.filters.find((f) => f.id === "shared:master")?.count === I.clusters.length - core;
      check(c.check === norm(L.check) && c.rules.length === 5 && c.rules.join("|") === L.rules.map(norm).join("|") && c.clusters.length === I.clusters.length && !off.length && filtersOk, `clusters: ${NAME[lang]}: the list says a cluster is no list of cuts, states the five rules and shows every duty of the ${I.clusters.length} clusters with all its items, the shared ones marked; ${core} share more than master data, ${I.clusters.length - core} only that${off.length ? `; off: ${off.slice(0, 4).join(", ")}` : ""}`);
      await page.click('#panel button.filter[data-filter="shared:core"]');
      const visible = await page.evaluate(() => [...document.querySelectorAll("#panel li.cluster")].filter((li) => !li.hidden).length);
      check(visible === core, `clusters: ${NAME[lang]}: "${L.filters.core}" shows ${visible} clusters`);
      if (lang === "de") await page.screenshot({ path: path.join(out, "clusters-de.png") });
      await closePanel(page);
      await openFrom(page, "#ladder-open");
      const rungRules = await page.evaluate(() => [...document.querySelectorAll('#panel .rung[data-rung="clusters"] ol.rules li')].map((li) => li.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim()));
      check(rungRules.join("|") === L.rules.map(norm).join("|"), `clusters: ${NAME[lang]}: the clusters rung of the ladder states the same five rules`);
      await closePanel(page);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- step3 (A3, E4) --------------------------------------------------------------------------------------
  if (wanted("step3")) {
    ran.push("step3");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      const promising = [];
      for (const step of [0, 1, 2, 3, 4]) {
        await atStep(page, step);
        if (/vielversprechend|most promising/i.test(await page.evaluate(() => document.body.innerText))) promising.push(step + 1);
      }
      await atStep(page, 2);
      const s = await page.evaluate(() => {
        const tx = (el) => (el ? el.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : "");
        return { text: tx(document.getElementById("story-text")), opens: [...document.querySelectorAll("#story-text button.count")].map((b) => b.dataset.open), label: tx(document.querySelector("#evidence .ev-twin .ev-label")), why: tx(document.querySelector("#evidence .ev-why")), whyOpens: [...document.querySelectorAll("#evidence .ev-why button.count")].map((b) => b.dataset.open), laws: [...document.querySelectorAll("#evidence .twin-law")].map((l) => l.textContent.trim().slice(0, 1)) };
      });
      const n = (x) => fmt(x, lang);
      const f = F.counts.funnel;
      const funnel = lang === "de"
        ? `${n(f.duties)} Pflichten › ${n(f.overlap.duties)} mit überschneidenden Angaben (${n(f.overlap.clusters)} Bündel) › ${n(f.core.duties)} teilen mehr als Stammdaten (${n(f.core.clusters)} Bündel) › ${n(f.priced.duties)} bepreist (${n(f.priced.clusters)} Bündel) › gestrichen erst nach Freigabe`
        : `${n(f.duties)} duties › ${n(f.overlap.duties)} with overlapping items (${n(f.overlap.clusters)} clusters) › ${n(f.core.duties)} share more than master data (${n(f.core.clusters)} clusters) › ${n(f.priced.duties)} priced (${n(f.priced.clusters)} cluster) › cut only after approval`;
      check(s.text === funnel && s.opens.join() === "duties,clusters,clusters:core,compare", `step3: ${NAME[lang]}: the funnel "${s.text}", each count opening what it counts (${s.opens.join(", ")})`);
      check(s.label === norm(W[lang].evidence.twin) && s.laws.join() === "A,B" && (lang === "de" ? /^Für diese Demo gewählt/ : /^Chosen for this demo/).test(s.why) && s.why.includes(n(F.waiting)) && s.whyOpens.join() === "clusters" && !promising.length, `step3: ${NAME[lang]}: "${s.label}", A and B; why this one: "${s.why}"; no "most promising" on any step${promising.length ? ` (but at ${promising.join(", ")})` : ""}`);
      const kpi = await page.evaluate(() => [...document.querySelectorAll(".kpi")].map((k) => { const of = k.querySelector(".kpi-of"); return { label: k.querySelector(".vc-stat__label").textContent.trim(), value: ([...k.querySelector(".vc-stat__value").childNodes].filter((c) => !(c.nodeType === 1 && /vc-stat__(unit|was)/.test(c.className))).map((c) => c.textContent).join("") + (of && !of.hidden ? ` ${of.textContent.trim()}` : "")).replace(/\s+/g, " ").trim(), note: k.querySelector(".kpi-note").textContent.trim() }; }));
      const E4 = lang === "de" ? ["Überschneidungen", "203 von 745", "Prüfkandidaten, keine Streichliste", "Gestrichene Berichtspflichten"] : ["Overlaps", "203 of 745", "to check, not to cut", "Reporting duties cut"];
      check(kpi[0].label === E4[0] && kpi[0].value === E4[1] && kpi[0].note === E4[2] && kpi[2].label === E4[3], `step3: ${NAME[lang]}: the key figures read "${kpi[0].label} ${kpi[0].value}, ${kpi[0].note}" and "${kpi[2].label}" (E4)`);
      if (lang === "de") await page.screenshot({ path: path.join(out, "step3-de.png") });
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- options (A4) ----------------------------------------------------------------------------------------
  if (wanted("options")) {
    ran.push("options");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 3);
      const o = await page.evaluate(() => [...document.querySelectorAll("#evidence .opt")].map((li) => ({ type: li.dataset.type, detail: (li.querySelector(".opt-detail")?.textContent || "").replace(/\s+/g, " ").trim(), opens: li.querySelector("button[data-open]")?.dataset.open })));
      const WHO = { merge: lang === "de" ? [/Handels- und Dienstleistungsstatistikgesetz/, /Wirtschaftsministerium/, /Bundestag/, /Bundesrat/, /statistische Ämter/] : [/Trade and Services Statistics Act/, /economy ministry/, /Bundestag/, /Bundesrat/, /statistical offices/], register_retrieval: lang === "de" ? [/Statistikregister/, /Statistisches Bundesamt/, /Finanzämter/, /Arbeitsagentur/] : [/statistics register/, /statistical office/, /tax offices/, /employment agency/], keep: lang === "de" ? [/Fachressort/] : [/department/] };
      const bad = o.filter((x) => !WHO[x.type]?.every((re) => re.test(x.detail)) || x.opens !== `derive:${x.type}`);
      check(o.length === 3 && !bad.length, `options: ${NAME[lang]}: each option names its rulebook or register and who acts, at its bar, and its amount opens it, keeping both included (${o.map((x) => `${x.type}: ${x.detail}`).join(" | ")})${bad.length ? `; off: ${bad.map((x) => x.type).join(", ")}` : ""}`);
      const info = {};
      for (const type of ["merge", "register_retrieval", "keep"]) {
        await openFrom(page, `#evidence .opt[data-type="${type}"] button[data-open]`);
        info[type] = await page.evaluate(() => {
          const box = document.querySelector("#panel .option-info");
          const tx = (el) => (el ? el.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : "");
          return box ? { first: box.parentElement.firstElementChild === box, happens: tx(box.querySelector(".info-happens")), example: tx(box.querySelector(".info-example .vc-tag")), duties: [...box.querySelectorAll(".info-duties li")].map(tx), heads: [...box.querySelectorAll(".derive-h")].map(tx), open: tx(box.querySelector(".assumed")), check: tx(box.querySelector(".dossier-check")), quotes: [...box.querySelectorAll("blockquote[data-quote]")].map((q) => q.dataset.quote), price: tx(document.querySelector("#panel .derive-price")) } : null;
        });
        await closePanel(page);
      }
      const x = X.explain(F, lang);
      const H = x.info("merge").heads;
      const off = Object.entries(info).filter(([type, i]) => {
        const want = x.info(type);
        return !i || !i.first || i.happens.length < 40 || i.example !== H.example || i.duties.length !== 2 || !i.duties.every((d) => /§ \d+/.test(d)) || !i.heads.includes(want.basisLabel) || !i.heads.includes(H.actors) || i.open.length < 20
          || (type === "keep" ? i.price : i.price !== norm(x.derive(type).priceTitle));
      }).map(([type]) => type);
      const notes = (lang === "de" ? /§ 9 Abs\. 1 (des Gesetzes über die Statistik im Produzierenden Gewerbe \()?ProdGewStatG/ : /§ 9 \(1\) (of the Production Statistics Act \()?ProdGewStatG/).test(info.merge?.check || "") && info.register_retrieval?.check.includes(lang === "de" ? "Statistikregister" : "statistics register") && ["r-register", "r-take", "r-monthly"].every((id) => info.register_retrieval.quotes.includes(id)) && info.keep?.quotes.includes("a-purpose");
      check(!off.length && notes, `options: ${NAME[lang]}: each option's panel begins with what happens, an example marked as one, the two duties with their sections, the rulebook or register, who acts and what is assumed or open; then where the figure comes from; the merge's draft and the register's name carry a note to check${off.length ? `; off: ${off.join(", ")}` : ""}${notes ? "" : "; a note or quote is missing"}`);
      // The same notes at the list of options and in the dossier.
      await openFrom(page, '#story-text button.count[data-open="options"]');
      const listed = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#panel li.option")].map((li) => [li.dataset.type, (li.querySelector(".dossier-check")?.textContent || "").trim()])));
      await closePanel(page);
      const dossier = {};
      for (const d of ["merge", "register_retrieval"]) { await atStep(page, 4, d); dossier[d] = norm(await page.evaluate(() => document.querySelector("#evidence .dossier-check")?.textContent || "")); }
      const w = W[lang].evidence;
      check(norm(listed.merge) === norm(w.reach) && norm(listed.register_retrieval) === norm(w.registerName) && dossier.merge === norm(w.reach) && dossier.register_retrieval === norm(w.registerName), `options: ${NAME[lang]}: the note to check stands at the option and at the dossier entry ("${dossier.merge.slice(0, 70)}…")`);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- affected --------------------------------------------------------------------------------------------
  if (wanted("affected")) {
    ran.push("affected");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      const w = W[lang];
      const want = norm(S.asText(w.evidence.who));
      const off = [];
      const who = () => page.evaluate(() => { const el = document.getElementById("who-line"); return el && el.getClientRects().length ? el.textContent.replace(/­/g, "").replace(/\s+/g, " ").trim() : null; });
      for (const [step, decision] of [[0, null], [1, null], [2, null], [3, null], [4, null], [4, "merge"], [4, "register_retrieval"], [4, "keep"]]) {
        await atStep(page, step, decision);
        const line = await who();
        if (step < 2 ? line !== null : line !== want) off.push(`${step + 1}${decision ? ` ${decision}` : ""}: "${line}"`);
        const note = norm(await page.textContent("#kpi-stake .kpi-note"));
        const k = S.kpisAt(F, step, decision);
        if (note !== norm(w.kpi.stake[k.stake.note])) off.push(`${step + 1}${decision ? ` ${decision}` : ""}: the tile's note "${note}"`);
      }
      const cap = fmt(D.cluster.population.units, lang);
      check(!off.length && want.includes(cap) && (lang === "de" ? /angenommen|nicht bekannt/ : /assumed|not known/).test(want), `affected: ${NAME[lang]}: "${want}" at steps 3 to 5, unmoved by a decision, which moves only the tile's note${off.length ? `; off: ${off.join("; ")}` : ""}`);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }

  // ---- addressees ------------------------------------------------------------------------------------------
  if (wanted("addressees")) {
    ran.push("addressees");
    for (const lang of LANGS) {
      const { page, ctx, errors } = await open(lang);
      await atStep(page, 1);
      await openFrom(page, '#story-text button.count[data-open="duties"]');
      const cards = await page.evaluate(() => [...document.querySelectorAll("#panel li.duty")].map((li) => ({ id: li.dataset.id, who: (li.querySelector(".duty-who")?.textContent || "").replace(/\s+/g, " ").trim(), pop: (li.querySelector(".duty-population")?.textContent || "").replace(/\s+/g, " ").trim() })));
      const off = [];
      for (const c of cards) {
        const d = I.duties.find((x) => x.id === c.id);
        if (!d) { off.push(`${c.id}: not in the inventory`); continue; }
        if (!norm(c.who).toLowerCase().includes(S.addresseeName(d.addressee, lang).toLowerCase())) off.push(`${c.id}: addressee "${c.who}"`);
        if (d.population) {
          const p = I.populations[d.population];
          const kind = d.units === p.units ? (lang === "de" ? "angenommen" : "assumed") : (lang === "de" ? "höchstens" : "at most");
          if (!c.pop.includes(fmt(d.units, lang)) || !c.pop.includes(kind) || !c.pop.toLowerCase().includes((lang === "de" ? p.de : p.en).toLowerCase().slice(0, 12))) off.push(`${c.id}: population "${c.pop}"`);
        } else if (c.pop) off.push(`${c.id}: a population R1 didn't give`);
      }
      check(cards.length === 745 && !off.length, `addressees: ${NAME[lang]}: all ${cards.length} duties show their addressee and, where R1 gave one, their population with size and kind${off.length ? `; off: ${off.slice(0, 4).join("; ")}` : ""}`);
      errorsSeen.push(...errors);
      await ctx.close();
    }
  }
  check(!errorsSeen.length, `no console or page error${errorsSeen.length ? `: ${[...new Set(errorsSeen)].slice(0, 4).join(" | ")}` : ""}`);
} catch (e) {
  check(false, `the suite ran to the end: ${e.message.split("\n")[0]}`);
} finally {
  await browser.close();
  await server.close();
}
const unknown = ONLY.filter((c) => !CASES.includes(c));
check(!unknown.length, `known cases${unknown.length ? `; unknown: ${unknown.join(", ")}` : ""}`);
finish(`PANELS OK (${ran.join(", ")})`);

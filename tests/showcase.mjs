// The prototype in Chromium, as a presenter uses it.
//   boot      the page starts without a console error, a security-policy violation or a request to
//             another site; a first visit in a German browser opens in English with the English guide
//   steps     each of the five steps by click, by key (1 to 5, arrows, Home) and by address (?step=):
//             its title, the step button marked current, the address following
//   play      Vici's decision bar says what the page waits for ("Your turn …") and its button, which
//             names where it leads ("Next: Reading"), goes there at once and the page waits; on arriving
//             at Reading the map replays the reading inside the step and stops at its end, never moving
//             the step; Next during the replay goes on; there is no Play, Pause or pause icon; from
//             "Pricing" it goes to the decision, where the decision's own bar asks instead and the focus
//             moves to the story, not to an option; the same in German; the button the page waits for
//             carries Vici's vc-attention on every step; with reduced motion there is no replay; the
//             person's step has a merlot marker
//   kpis      the three key figures (data-vc-kpi), top right, answering first with the values
//             js/story.js computes at every step, before and after each decision
//   decide    the decision weighs the options the same (A4c): they are a group of radios with none chosen,
//             and the bar holds one primary button, which records the choice and takes its name; pressed
//             with nothing chosen it decides nothing and takes the focus to the options; the arrow keys
//             move the choice, not the step. Then each of the three decisions: the title states the result, the outcome says why in words,
//             the key figures, the dossier (the reports named in words, the reason in words, the draft
//             wording); the bar says the story is over and Start again starts it over; the decision stays
//             when the presenter steps back and forth, and Back to the start clears it
//   ids       no record id of data/story.js or data/inventory.js on any screen, every step and every
//             decision and the lists, the comparison and the derivation, both languages; the browser keeps
//             only the keys Vici allows (the language and the theme, the guide's note for the tab)
//   language  EN | DE switches every visible word without a reload, also while the agent works; the address
//             and the browser keep the choice; ?lang= wins over the stored choice
//   overlap   A1: at 1920 × 1080, 1536 × 864, 1440 × 900, 1366 × 768 and 1280 × 720, and at 1280 × 720 once
//             more with text 1 % wider, in English and German, before and after each decision: no visible
//             text box of the header, the key figures, the step bar or the law list's head overlaps
//             another, and the law list's two column heads keep 8 px or more between them; a planted
//             overlap is caught
//   layout    at 1920 × 1080, 1536 × 864, 1440 × 900, 1366 × 768 and 1280 × 720, in English and German, light
//             and dark, in all five steps and after a decision: nothing scrolls or overflows, no count leaves its tile,
//             the bar that asks, the decision's button and its options are in view, every option shows in full above
//             the decision's bar, the header keeps one row; a list opened beside the story fits the screen
//             below the steps and leaves the law map in view; at 375 px the page reflows without sideways
//             scrolling and the bar keeps to the bottom of the screen without covering the end of the step
// Usage: NODE_PATH="$(npm root -g)" node tests/showcase.mjs [case …]
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import { APP_ROOT, launchBrowser, serveStatic, wanted, outDir, openPage, closeGuide, VIEWPORTS, decideOn, chooseOption } from "./lib/harness.mjs";

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync(path.join(APP_ROOT, "data/story.js"), "utf8"), sandbox);
const S = await import(pathToFileURL(path.join(APP_ROOT, "js/story.js")).href);
const { COPY } = await import(pathToFileURL(path.join(APP_ROOT, "js/copy.js")).href);
const F = S.factsOf(sandbox.window.DUTY_RADAR);
const { recordIds } = await import(pathToFileURL(path.join(APP_ROOT, "tests/lib/ids.mjs")).href);
const INV = (() => { const sb = { window: {} }; vm.createContext(sb); vm.runInContext(readFileSync(path.join(APP_ROOT, "data/inventory.js"), "utf8"), sb); return sb.window.DUTY_RADAR_INVENTORY; })();
const IDS_OF_DATA = [...new Set([...recordIds(sandbox.window.DUTY_RADAR), ...INV.duties.map((d) => d.id), ...INV.discarded.map((d) => d.id), ...INV.clusters.map((c) => c.id), ...Object.keys(INV.populations)])];
// The page counts the funnel and the duty types from the inventory once it has loaded it.
F.counts = S.countsOf(INV);
const W = { en: S.words(F, "en"), de: S.words(F, "de") };
const IDS = S.STEP_IDS;

const results = [];
const check = (ok, what) => results.push([!!ok, what]);
const out = await outDir("showcase");
const server = await serveStatic(APP_ROOT, 8461);
const browser = await launchBrowser();
const open = (query = "", opts = {}) => openPage(browser, server.base, query, opts);

/** What the page shows: step, playback, decision, the story's title and the three tiles. */
const view = (page) => page.evaluate(() => {
  const dr = window.dutyRadar;
  const tile = (id) => {
    const el = document.getElementById(id);
    const of = el.querySelector(".kpi-of");
    const was = el.querySelector(".vc-stat__was");
    // Vici 2.0: the number stands between its units (vc-stat__unit--before, vc-stat__unit); Vici.figure may wrap it in a mark.
    const value = el.querySelector(".vc-stat__value");
    const number = [...value.childNodes].filter((n) => !(n.nodeType === 1 && /vc-stat__(unit|was)/.test(n.className))).map((n) => n.textContent).join("").trim();
    return { label: el.querySelector(".vc-stat__label").textContent, value: number + (of && !of.hidden ? ` ${of.textContent.trim()}` : ""), was: was && !was.hidden ? was.textContent : null, note: el.querySelector(".kpi-note").textContent };
  };
  return {
    index: dr.state.index, playing: Boolean(dr.state.replay), decision: dr.state.decision, p: dr.state.replay ? dr.state.replay.p : 0,
    step: new URL(location.href).searchParams.get("step"), lang: document.documentElement.lang,
    current: [...document.querySelectorAll("#steps .vc-step__button")].findIndex((b) => b.getAttribute("aria-current") === "step"),
    title: document.getElementById("story-title").textContent,
    twice: tile("kpi-twice"), stake: tile("kpi-stake"), cut: tile("kpi-cut"),
    play: document.querySelector("#play .next-text").textContent,
    ask: (() => {
      const bar = document.getElementById("ask");
      return { hidden: bar.hidden, state: bar.dataset.state, lead: document.getElementById("ask-lead").textContent, what: document.getElementById("ask-what").textContent, attention: document.getElementById("play").classList.contains("vc-attention") };
    })(),
    read: document.querySelectorAll('#lawmap button.law[data-state="read"]').length,
    decisionAsk: document.getElementById("decision-bar").getClientRects().length ? document.getElementById("decision-ask").textContent.replace(/\s+/g, " ").trim() : null,
    focus: document.activeElement && document.activeElement.id
  };
});
/** The three tiles as js/story.js words them at a step, after a decision. */
const expected = (lang, index, decision = null) => {
  const w = W[lang];
  const k = S.kpisAt(F, index, decision);
  return {
    twice: { label: w.kpi.twice.label, value: `${w.n(k.twice.value)} ${w.kpi.twice.of} ${w.n(k.twice.of)}`, was: null, note: w.kpi.twice.note },
    stake: { label: w.kpi.stake.label, value: w.money(k.stake.value), was: k.stake.was === null ? null : w.money(k.stake.was), note: w.kpi.stake[k.stake.note] },
    cut: { label: w.kpi.cut.label, value: `${w.n(k.cut.value)} ${w.kpi.cut.of} ${w.n(k.cut.of)}`, was: k.cut.was === null ? null : w.n(k.cut.was), note: w.kpi.cut.note }
  };
};
const tilesMatch = (v, e) => ["twice", "stake", "cut"].every((t) => v[t].label === e[t].label && v[t].value === e[t].value && v[t].was === e[t].was && v[t].note === e[t].note);
const show = (v) => `${v.twice.value} / ${v.stake.was === null ? "" : `${v.stake.was} → `}${v.stake.value} (${v.stake.note}) / ${v.cut.was === null ? "" : `${v.cut.was} → `}${v.cut.value}`;
/** Text as read: every run of spaces, no-break spaces included, as one space. */
const norm = (text) => String(text).replace(/\s+/g, " ").trim();

try {
  // ---- boot ----------------------------------------------------------------------------------------
  if (wanted("boot")) {
    const { page, ctx, errors, outside, csp } = await open("");
    const s = await page.evaluate(() => ({ en: document.getElementById("guide-en").open, de: document.getElementById("guide-de").open, enBtn: !document.querySelector('[data-vc-guide-open="guide-en"]').hidden, deBtn: !document.querySelector('[data-vc-guide-open="guide-de"]').hidden }));
    check(s.en && !s.de && s.enBtn && !s.deBtn, "boot: a first visit in a German browser opens in English, with the English guide open and its button shown");
    await closeGuide(page);
    const v = await view(page);
    check(v.index === 0 && v.lang === "en-GB" && v.title === W.en.steps.target.title && tilesMatch(v, expected("en", 0)), `boot: the first step, its title and the key figures at their start (${show(v)})`);
    check(!errors.length && !outside.length && !(await csp()).length, `boot: no console error, no policy violation, no request to another site${errors.length || outside.length ? `; ${[...errors, ...outside].join("; ")}` : ""}`);
    await page.screenshot({ path: path.join(out, "boot-guide-closed.png") });
    await ctx.close();
  }

  // ---- steps by click, key and address -----------------------------------------------------------------
  if (wanted("steps")) {
    const { page, ctx } = await open("?guide=0");
    let ok = true;
    for (const [i, id] of IDS.entries()) {
      await page.click(`#steps [data-step="${id}"] button`);
      const v = await view(page);
      if (v.index !== i || v.step !== id || v.current !== i || v.title !== W.en.steps[id].title) ok = false;
    }
    check(ok, "steps: each step by its button: its title, the button marked current, ?step= in the address");
    const keys = [];
    for (const [key, want] of [["Home", 0], ["3", 2], ["ArrowRight", 3], ["ArrowLeft", 2], ["5", 4], ["ArrowRight", 4], ["1", 0], ["ArrowLeft", 0]]) {
      await page.keyboard.press(key);
      keys.push((await view(page)).index === want);
    }
    check(keys.every(Boolean), `steps: the keys 1 to 5, the arrows and Home move between the steps and stop at the ends (${keys.map((k) => (k ? "✓" : "✗")).join("")})`);
    await ctx.close();
    const direct = [];
    for (const [i, id] of IDS.entries()) {
      const { page: p2, ctx: c2 } = await open(`?guide=0&step=${id}`);
      const v = await view(p2);
      direct.push(v.index === i && tilesMatch(v, expected("en", i)));
      await c2.close();
    }
    check(direct.every(Boolean), "steps: ?step= opens each step with its key figures");
  }

  // ---- play: Next, and nothing moves by itself ------------------------------------------------------------
  // Vici 2.0 (3.0.0): the bar's button goes to the next step at once and the page waits there; there is no
  // Pause, since nothing runs on to pause. On arriving at Reading or Matching the law map replays the agent's
  // work of the step before and stops at the end of the step. This case replaces 2.3.0's checks of the walk
  // that ran to the next step by itself (working bar, Pause, resume, double click), case for case.
  if (wanted("play")) {
    // What the bar asks at each step, as the brief words it; the button is named after the next step.
    const ASKS = {
      en: [`Let the agent read the ${F.laws} laws.`, "See which duties overlap in their items.", "Let the agent price the options.", "Decide what goes into the dossier."],
      de: [`Lassen Sie den Agenten die ${F.laws} Vorschriften lesen.`, "Sehen Sie, welche Pflichten sich in ihren Angaben überschneiden.", "Lassen Sie den Agenten die Optionen bepreisen.", "Entscheiden Sie, was ins Dossier kommt."]
    };
    // E2: the steps are named with nouns.
    const NEXT = { en: ["Next: Reading", "Next: Matching", "Next: Pricing", "Next: Decision"], de: ["Weiter: Erfassung", "Weiter: Abgleich", "Weiter: Bepreisung", "Weiter: Entscheidung"] };
    const LEAD = { en: "Your turn", de: "Sie sind dran" };
    const DECISION = { en: `Your turn ${COPY.en["decide.ask"]}`, de: `Sie sind dran ${COPY.de["decide.ask"]}` };
    for (const lang of ["en", "de"]) {
      const { page, ctx, errors } = await open(`?guide=0&speed=20&lang=${lang}`);
      const visits = [];
      const asked = [];
      for (let i = 0; i < 4; i++) {
        const v = await view(page);
        asked.push(!v.ask.hidden && v.ask.lead === LEAD[lang] && v.ask.what === ASKS[lang][i] && v.play === NEXT[lang][i] && v.ask.attention === true && v.decisionAsk === null);
        await page.click("#play");
        visits.push((await view(page)).index);
        await page.waitForFunction(() => !window.dutyRadar.state.replay, null, { timeout: 5000 });
      }
      const last = await view(page);
      check(asked.every(Boolean), `play: ${lang.toUpperCase()}: at each of the first four steps the bar says "${LEAD[lang]}" and what to do, and its button names where it leads (${asked.map((a) => (a ? "✓" : "✗")).join("")})`);
      check(visits.join() === "1,2,3,4" && last.index === 4 && !last.playing && last.ask.hidden && last.decisionAsk === DECISION[lang] && last.focus === "story", `play: ${lang.toUpperCase()}: the button goes to the next step at once (${visits.join(", ")}) and from the fourth to the decision, where the decision's own bar asks "${last.decisionAsk}" and the focus moves to the story (${last.focus || "nothing"}), not to an option`);
      await page.keyboard.press(" ");
      await page.waitForTimeout(150);
      const spaced = await view(page);
      check(spaced.index === 4 && spaced.decision === null && !spaced.playing, `play: ${lang.toUpperCase()}: Space at the decision neither approves an option nor starts over`);
      check(!errors.length, `play: ${lang.toUpperCase()}: no console error`);
      await ctx.close();
    }
    // At normal speed: Next goes to Reading at once, the map replays the reading inside the step, ends with every
    // law read and waits; the step never changes by itself.
    const { page: p2, ctx: c2, errors } = await open("?guide=0");
    await p2.click("#play");
    const arrived = await view(p2);
    await p2.waitForTimeout(1200);
    const working = await view(p2);
    check(arrived.index === 1 && working.index === 1 && working.playing && working.read > 0 && working.read < F.laws && working.play === "Next: Matching" && working.ask.lead === "Your turn" && working.ask.attention === true, `play: Next goes to Reading at once (step ${arrived.index + 1}); while the map replays the reading (${working.read} of ${F.laws} laws read) the bar already asks for the next step`);
    await p2.waitForTimeout(2600);
    const ended = await view(p2);
    await p2.waitForTimeout(5000);
    const later = await view(p2);
    check(!ended.playing && ended.index === 1 && ended.read === F.laws && later.index === 1 && later.read === F.laws && !later.playing && later.title === ended.title, `play: the replay stops at the end of the step with all ${F.laws} laws read, and the page stays on Reading (${later.index + 1})`);
    await p2.evaluate(() => window.dutyRadar.goTo(0));
    await p2.click("#play");
    await p2.waitForTimeout(400);
    await p2.click("#play");
    const skipped = await view(p2);
    check(skipped.index === 2, `play: Next during the replay goes on to Matching (step ${skipped.index + 1}) instead of pausing`);
    const noPause = await p2.evaluate(() => !document.querySelector(".vc-icon--pause") && ![...document.querySelectorAll("button")].some((b) => /^(pause|play|resume)$/i.test(b.textContent.trim())));
    check(noPause, "play: no Play, Pause or Resume button and no pause icon anywhere on the page");
    check(!errors.length, "play: no console error while the map replays");
    await c2.close();
    // vc-attention: the button the page waits for draws the eye at once, Vici 2.0's outline closing in and
    // then staying, on every step it waits on.
    const { page: p3, ctx: c3 } = await open("?guide=0");
    const ring = () => p3.evaluate(() => { const b = document.getElementById("play"); const cs = getComputedStyle(b); return { on: b.classList.contains("vc-attention"), animation: cs.animationName, frame: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 }; });
    const atOnce = await ring();
    await p3.click("#play");
    await p3.waitForTimeout(200);
    const next = await ring();
    check(atOnce.on && atOnce.animation === "vc-attention" && atOnce.frame && next.on, `play: vc-attention at once where the page waits (${atOnce.animation}), and again on the next step`);
    await p3.dblclick("#play");
    await p3.waitForTimeout(300);
    check((await view(p3)).index === 3, "play: a double click goes two steps on, as two clicks do, and nothing else");
    await p3.evaluate(() => window.dutyRadar.goTo(0));
    await p3.emulateMedia({ reducedMotion: "reduce" });
    await p3.click("#play");
    await p3.waitForTimeout(100);
    const quiet = await ring();
    const still = await view(p3);
    check(quiet.on && quiet.frame && !still.playing && still.read === F.laws, "play: with reduced motion the button keeps its ring as a still frame and the map shows the step's end state at once, without a replay");
    const marker = await p3.evaluate(() => {
      const color = (sel) => getComputedStyle(document.querySelector(sel)).color;
      return { person: color('#steps [data-step="decide"] .vc-step__marker'), other: color('#steps [data-step="prices"] .vc-step__marker') };
    });
    check(marker.person !== marker.other, `play: the person's step has a marker of its own colour (${marker.person}, the others ${marker.other})`);
    await c3.close();
  }

  // ---- key figures, step by step ----------------------------------------------------------------------
  if (wanted("kpis")) {
    for (const lang of ["en", "de"]) {
      const { page, ctx } = await open(`?guide=0&lang=${lang}`);
      const wrong = [];
      for (const [i, id] of IDS.entries()) {
        await page.click(`#steps [data-step="${id}"] button`);
        const v = await view(page);
        if (!tilesMatch(v, expected(lang, i))) wrong.push(`${id}: ${show(v)}`);
      }
      check(!wrong.length, `kpis: ${lang.toUpperCase()}, the three key figures at each step${wrong.length ? `; wrong: ${wrong.join(" | ")}` : ""}`);
      // Vici 2.0: the key figures stand at the top right of the screen's head, beside the claim, under the band.
      const where = await page.evaluate(() => { const band = document.querySelector(".vc-header").getBoundingClientRect().bottom; return [...document.querySelectorAll("[data-vc-kpi]")].map((el) => { const r = el.getBoundingClientRect(); return { name: el.dataset.vcKpi, top: r.top - band, left: r.left, right: r.right }; }); });
      check(where.length === 3 && where.every((t) => t.top >= 0 && t.top < 40 && t.left > 1920 * 0.55) && where.map((t) => t.name).join() === "Overlaps,Relief at stake a year,Reporting duties cut", `kpis: ${lang.toUpperCase()}, the three tiles marked data-vc-kpi sit top right (${where.map((t) => `${t.name} at ${Math.round(t.left)} px`).join(", ")})`);
      await ctx.close();
    }
  }

  // ---- the three decisions ---------------------------------------------------------------------------------
  if (wanted("decide")) {
    for (const choice of S.CHOICES) {
      const { page, ctx, errors } = await open("?guide=0&step=decide");
      const before = await view(page);
      // Equal weight (A4c): three radios, none chosen, none styled apart; one button in the bar, the primary.
      const choice0 = await page.evaluate(() => {
        const radios = [...document.querySelectorAll('#evidence .opts-group[role="radiogroup"] input[type="radio"][name="choice"]')];
        const rows = radios.map((r) => r.closest(".opt"));
        const bar = [...document.querySelectorAll("#decision-bar button")];
        return {
          values: radios.map((r) => r.value).join(), checked: radios.filter((r) => r.checked).length, shown: radios.every((r) => r.closest("label").getClientRects().length > 0),
          alike: new Set(rows.map((li) => `${li.className}|${getComputedStyle(li).backgroundColor}|${getComputedStyle(li.querySelector(".opt-name")).fontWeight}`)).size === 1,
          bar: bar.map((b) => b.id).join(), primary: bar.length === 1 && bar[0].classList.contains("vc-attention") && !/vc-button--(outline|secondary|ghost)/.test(bar[0].className), label: document.getElementById("decide-label").textContent
        };
      });
      // Pressed with nothing chosen: nothing is decided, the live region says why, the focus goes to the options.
      await page.click("#decide");
      const early = await page.evaluate(() => ({ decision: window.dutyRadar.state.decision, said: document.getElementById("announce").textContent, focus: document.activeElement?.name || "" }));
      // The arrow keys move the choice within the group, not the step.
      await chooseOption(page, "merge");
      await page.keyboard.press("ArrowDown");
      const moved = await page.evaluate(() => ({ index: window.dutyRadar.state.index, choice: window.dutyRadar.state.choice, label: document.getElementById("decide-label").textContent }));
      await chooseOption(page, choice);
      const label = await page.evaluate(() => document.getElementById("decide-label").textContent);
      check(choice0.values === S.CHOICES.join() && choice0.checked === 0 && choice0.shown && choice0.alike && choice0.bar === "decide" && choice0.primary && choice0.label === COPY.en["decide.record"]
        && early.decision === null && early.said === COPY.en["decide.first"] && early.focus === "choice"
        && moved.index === 4 && moved.choice === "register_retrieval" && moved.label === COPY.en["decide.register_retrieval"] && label === COPY.en[`decide.${choice}`],
        `decide: ${choice}: the options weigh the same, a group of radios with none chosen, and the bar's one primary button reads "${choice0.label}"; pressed early it decides nothing and goes to the options; the arrows move the choice; chosen, it reads "${label}"`);
      await page.click("#decide");
      const v = await view(page);
      const shown = await page.evaluate(() => ({
        title: document.getElementById("story-title").textContent,
        outcome: document.getElementById("decision-outcome").textContent,
        outcomeShown: !document.getElementById("decision-outcome").hidden,
        actionsShown: document.getElementById("decision-bar").getClientRects().length > 0,
        dossier: document.querySelector(".ev-dossier")?.textContent.replace(/\s+/g, " ").trim() || "",
        focus: document.activeElement?.id
      }));
      const o = F.option[choice];
      const w = W.en;
      const named = shown.dossier.includes(norm(w.evidence.entry[choice])) && shown.dossier.includes(w.evidence.reason(o.reason.code)) && !shown.dossier.includes(o.reason.code);
      const dossierOk = named && (choice === "keep" ? shown.dossier.includes(norm(w.evidence.keptText)) : shown.dossier.includes(norm(o.wording)) && shown.dossier.includes("[Entwurf, rechtlich zu prüfen]") && shown.dossier.includes(norm(o.gist)));
      const over = v.ask.state === "done" && !v.ask.hidden && v.ask.lead === w.ask.done && v.ask.what === w.ask.over && v.play === w.ask.again && !v.ask.attention;
      check(tilesMatch(before, expected("en", 4)) && v.decision === choice && tilesMatch(v, expected("en", 4, choice)) && shown.title === w.decided[choice].title && shown.outcome === w.decided[choice].text && shown.outcomeShown && !shown.actionsShown && dossierOk && over && shown.focus === "decision-outcome", `decide: ${choice}: the title "${shown.title}", the outcome, the key figures (${show(v)}), the dossier${dossierOk ? "" : " (dossier wrong)"} and the bar that says it is over${over ? "" : " (bar wrong)"}`);
      await page.keyboard.press("ArrowLeft");
      const back = await view(page);
      await page.keyboard.press("ArrowRight");
      const again = await view(page);
      check(back.index === 3 && tilesMatch(back, expected("en", 3)) && again.decision === choice && tilesMatch(again, expected("en", 4, choice)), `decide: ${choice}: back at "It prices" the relief is at stake again; at the decision the answer is still there`);
      await page.screenshot({ path: path.join(out, `decided-${choice}.png`) });
      await page.click("#play");
      const anew = await view(page);
      check(anew.index === 0 && anew.decision === null && anew.ask.state === "waiting" && anew.ask.attention === true && tilesMatch(anew, expected("en", 0)), `decide: ${choice}: Start again goes back to the target, the decision cleared`);
      await page.click('#steps [data-step="decide"] button');
      await decideOn(page, choice);
      await page.click("#restart");
      await page.click('#steps [data-step="decide"] button');
      const cleared = await view(page);
      check(cleared.decision === null && tilesMatch(cleared, expected("en", 4)) && await page.evaluate(() => document.getElementById("decision-bar").getClientRects().length > 0), `decide: ${choice}: Back to the start clears the decision and its bar asks again`);
      check(!errors.length, `decide: ${choice}: no console error`);
      await ctx.close();
    }
  }

  // ---- the language ------------------------------------------------------------------------------------
  if (wanted("language")) {
    const { page, ctx, errors } = await open("?guide=0&step=twice");
    await page.click('.lang-option[data-lang="de"]');
    const de = await view(page);
    const text = await page.evaluate(() => document.body.innerText);
    const english = Object.entries(COPY.en).filter(([k, v]) => k !== "doc.title" && v !== COPY.de[k] && v.length > 3).map(([, v]) => v.trim()).filter((v) => text.includes(v));
    const german = [W.de.steps.twice.title, W.de.steps.twice.text, W.de.kpi.twice.label, W.de.kpi.stake.label, W.de.evidence.stage, W.de.evidence.shared, COPY.de["strip.note"], COPY.de["byline.label"]].map(S.asText).filter((v) => !text.includes(v));
    const state = await page.evaluate(() => ({ url: new URL(location.href).searchParams.get("lang"), stored: localStorage.getItem("dr.lang"), title: document.title, guideDe: !document.querySelector('[data-vc-guide-open="guide-de"]').hidden, guideEn: !document.querySelector('[data-vc-guide-open="guide-en"]').hidden, pressed: document.querySelector('.lang-option[data-lang="de"]').getAttribute("aria-pressed") }));
    check(de.lang === "de" && de.index === 2 && tilesMatch(de, expected("de", 2)) && !english.length && !german.length, `language: DE switches every word in place, at the same step${english.length ? `; still English: ${english.join(" | ")}` : ""}${german.length ? `; missing German: ${german.join(" | ")}` : ""}`);
    check(state.url === "de" && state.stored === "de" && state.title === COPY.de["doc.title"] && state.guideDe && !state.guideEn && state.pressed === "true", "language: the address says ?lang=de, the browser remembers it, the tab title and the guide's button are German");
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.boot === "ready");
    check((await view(page)).lang === "de", "language: a reload keeps German");
    await page.goto(`${server.base}?guide=0&lang=en`);
    await page.waitForFunction(() => document.documentElement.dataset.boot === "ready");
    check((await view(page)).lang === "en-GB", "language: ?lang=en wins over the stored German");
    // Switching while the map replays the reading.
    await page.click('#steps [data-step="target"] button');
    await page.click("#play");
    await page.waitForTimeout(1200);
    await page.click('.lang-option[data-lang="de"]');
    const mid = await view(page);
    await page.waitForFunction(() => window.dutyRadar.state.index === 1 && !window.dutyRadar.state.replay, null, { timeout: 15000 });
    const arrived = await view(page);
    check(mid.playing && mid.index === 1 && mid.twice.label === W.de.kpi.twice.label && mid.ask.lead === "Sie sind dran" && mid.play === "Weiter: Abgleich" && arrived.index === 1 && arrived.title === W.de.steps.reads.title && arrived.ask.what === "Sehen Sie, welche Pflichten sich in ihren Angaben überschneiden." && tilesMatch(arrived, expected("de", 1)), "language: switching to German while the map replays the reading keeps the replay, the bar asks in German, and the step ends in German");
    check(!errors.length, `language: no console error${errors.length ? `; ${errors.join("; ")}` : ""}`);
    await ctx.close();
  }

  // ---- record ids --------------------------------------------------------------------------------------------
  if (wanted("ids")) {
    const recordIdProblems = await (async () => {
      const dir = [process.env.VICI_DIR, path.resolve(APP_ROOT, "..", "ViciDesign")].filter(Boolean).find((d) => existsSync(path.join(d, "scripts", "lib", "ids.mjs")));
      return dir ? (await import(pathToFileURL(path.join(dir, "scripts", "lib", "ids.mjs")).href)).recordIdProblems : null;
    })();
    const storedKeyProblems = await (async () => {
      const dir = [process.env.VICI_DIR, path.resolve(APP_ROOT, "..", "ViciDesign")].filter(Boolean).find((d) => existsSync(path.join(d, "scripts", "lib", "storage.mjs")));
      return dir ? (await import(pathToFileURL(path.join(dir, "scripts", "lib", "storage.mjs")).href)).storedKeyProblems : () => [];
    })();
    if (!recordIdProblems) {
      check(!process.argv.includes("--require-vici"), "ids: (skipped) no ViciDesign checkout with scripts/lib/ids.mjs at ../ViciDesign or in VICI_DIR");
    } else {
      const found = [];
      const stored = [];
      let screens = 0;
      for (const lang of ["en", "de"]) {
        const { page, ctx } = await open(`?guide=0&lang=${lang}`);
        const states = [...IDS.map((id, i) => [id, i, null]), ...S.CHOICES.map((c) => [`decided ${c}`, 4, c])];
        for (const [name, i, decision] of states) {
          await page.evaluate((n) => { window.dutyRadar.restart(); window.dutyRadar.goTo(n); }, i);
          if (decision) await decideOn(page, decision);
          await page.waitForTimeout(150);
          screens += 1;
          for (const p of recordIdProblems(await page.evaluate(() => document.body.innerText), IDS_OF_DATA)) found.push(`${lang} ${name}: ${p}`);
        }
        // What opens beside the story: the ladder, a law's duties, all duties, the clusters, the comparison, a derivation.
        for (const [step, open] of [[0, "#ladder-open"], [2, '#lawmap button.law[data-id="gewo"]'], [1, '#story-text button.count[data-open="flagged"]'], [2, '#story-text button.count[data-open="clusters"]'], [2, "#compare-open"], [3, "#kpi-stake"]]) {
          await page.evaluate((n) => { window.dutyRadar.closePanel?.(); window.dutyRadar.goTo(n); }, step);
          await page.click(open);
          await page.waitForFunction(() => document.getElementById("panel")?.dataset.ready === "true", null, { timeout: 8000 });
          screens += 1;
          for (const p of recordIdProblems(await page.evaluate(() => document.body.innerText), IDS_OF_DATA)) found.push(`${lang} ${open}: ${p}`);
          await page.keyboard.press("Escape");
        }
        // The browser keeps only what Vici allows: the language, the theme and the guide's note for the tab.
        stored.push(...storedKeyProblems(await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) })), { prefix: "dr" }));
        await ctx.close();
      }
      const planted = recordIdProblems(`${W.en.steps.decide.agent} ${F.D.cluster.id}`, IDS_OF_DATA).length > 0;
      check(planted && screens === 28 && !found.length, `ids: none of the ${IDS_OF_DATA.length} ids of data/story.js and data/inventory.js on ${screens} screens, every step, every decision and six lists in both languages, after a planted id is caught${found.length ? `; found: ${found.slice(0, 4).join(" | ")}` : ""}`);
      check(!stored.length, `ids: the browser keeps only the keys Vici allows${stored.length ? `; ${[...new Set(stored)].join("; ")}` : ""}`);
    }
  }

  // ---- layout ---------------------------------------------------------------------------------------------
  // ---- overlap (A1) -------------------------------------------------------------------------------------------
  if (wanted("overlap")) {
    // Every visible line of text in the header (the key figures included), the step bar and the law list's
    // heads, as the browser lays it out, and the gap between the two column heads of each half of the map.
    const lines = (page) => page.evaluate(() => {
      const out = [];
      for (const sel of [".vc-header", ".vc-screen__head", ".lawmap-head"]) for (const root of document.querySelectorAll(sel)) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(), k = 0; n; n = walker.nextNode(), k += 1) {
          const el = n.parentElement;
          if (!n.textContent.trim() || !el.getClientRects().length || el.closest(".vc-visually-hidden, .vc-tooltip, [hidden]")) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility !== "visible" || Number(cs.opacity) === 0) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          // A text box runs from the font's ascent to its descent, past the line where Vici sets a tight leading
          // (the claim, a key figure's number): what counts is the middle 70 % of it, where the letters are.
          for (const b of range.getClientRects()) if (b.width > 0.5 && b.height > 0.5) out.push({ node: `${sel}#${k}`, who: `${n.textContent.trim().slice(0, 18)}`, l: b.left, r: b.right, t: b.top + b.height * 0.15, b: b.bottom - b.height * 0.15 });
        }
      }
      const gaps = [...document.querySelectorAll(".lawmap-head")].map((h) => Math.round((h.querySelector(".h-twice").getBoundingClientRect().left - h.querySelector(".h-duties").getBoundingClientRect().right) * 10) / 10);
      return { out, gaps };
    });
    // Two lines overlap when they share more than 2 px both ways: glyph boxes may reach a pixel past a tight line.
    const hits = ({ out }) => {
      const found = [];
      for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
        const a = out[i]; const b = out[j];
        if (a.node !== b.node && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2) found.push(`"${a.who}" × "${b.who}"`);
      }
      return found;
    };
    // The check catches what it is for: a column head pushed onto its neighbour.
    {
      const { page, ctx } = await open("?guide=0&lang=de", { width: 1280, height: 720 });
      await page.evaluate(() => { for (const h of document.querySelectorAll(".lawmap-head .h-twice")) h.style.translate = "-48px 0"; });
      const planted = await lines(page);
      check(hits(planted).length > 0 && planted.gaps.every((g) => g < 8), `overlap: control: a column head pushed 48 px onto its neighbour is caught (${hits(planted).length} overlaps, gaps ${planted.gaps.join("/")} px)`);
      await ctx.close();
    }
    const runs = [...VIEWPORTS.map(([width, height]) => ({ width, height, wider: false })), { width: 1280, height: 720, wider: true }];
    for (const { width, height, wider } of runs) {
      for (const lang of ["en", "de"]) {
        const { page, ctx, errors } = await open(`?guide=0&lang=${lang}`, { width, height });
        if (wider) await page.evaluate(() => { document.documentElement.style.letterSpacing = "0.01em"; });
        const problems = [];
        let least = Infinity;
        for (const [i, decision] of [[0, null], [2, null], [4, "merge"], [4, "register_retrieval"], [4, "keep"]]) {
          await page.evaluate(([n]) => { window.dutyRadar.restart(); window.dutyRadar.goTo(n); }, [i]);
          if (decision) await decideOn(page, decision);
          await page.waitForTimeout(450);
          const m = await lines(page);
          const h = hits(m);
          if (h.length) problems.push(`${i + 1}${decision ? ` ${decision}` : ""}: ${h.slice(0, 3).join(", ")}`);
          least = Math.min(least, ...m.gaps);
          if (m.gaps.some((g) => g < 8)) problems.push(`${i + 1}${decision ? ` ${decision}` : ""}: column heads ${m.gaps.join("/")} px apart`);
        }
        check(!problems.length && !errors.length, `overlap: ${width} × ${height}${wider ? "+" : ""}, ${lang.toUpperCase()}: no text overlaps in the header, the key figures, the step bar or the law list's head, before and after each decision; the column heads at least ${least} px apart${problems.length ? `; ${problems.join("; ")}` : ""}${errors.length ? `; errors: ${errors.join("; ")}` : ""}`);
        await ctx.close();
      }
    }
  }

  if (wanted("layout")) {
    const measure = (page) => page.evaluate(() => {
      const se = document.scrollingElement;
      const over = (el) => el && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1);
      const cut = [...document.querySelectorAll(".law-name, .law-duties, .law-twice, .topic-name, .kpi .vc-stat__label, .kpi .vc-stat__value, .kpi-note, .vc-step__label, .opt-name, .opt-value, .brand-name")].filter((el) => el.getClientRects().length && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.trim().slice(0, 24));
      const lawOut = [...document.querySelectorAll("#lawmap button.law")].filter((li) => { const r = li.getBoundingClientRect(); const a = li.querySelector(".law-duties").getBoundingClientRect(); return a.right > r.right + 0.5 || a.bottom > r.bottom + 0.5; }).map((li) => li.dataset.id);
      // Vici 2.0: each exhibit scrolls on its own; the band, the claim, the key figures, the bar and the byline
      // stay on the screen. What must show without scrolling: every law of the map (the legend and the source
      // line may scroll), and at the decision every option and the decision's button.
      const story = document.getElementById("story").getBoundingClientRect();
      const stage = document.querySelector(".stage").getBoundingClientRect();
      const lawsCut = [...document.querySelectorAll("#lawmap button.law")].filter((li) => { const r = li.getBoundingClientRect(); return r.bottom > stage.bottom + 0.5 || r.top < stage.top - 0.5; }).length;
      // The options sit in the story exhibit and must show inside it; the button that records sits in the bar
      // and must show inside the window.
      const turn = document.getElementById("turn").getBoundingClientRect();
      const options = [...document.querySelectorAll('#evidence input[name="choice"]')].filter((b) => b.offsetParent !== null).map((b) => b.getBoundingClientRect());
      const record = [...document.querySelectorAll("#decide")].filter((b) => b.offsetParent !== null).map((b) => b.getBoundingClientRect());
      const hidden = options.filter((r) => r.bottom > Math.min(story.bottom, turn.top) + 0.5 || r.top < story.top).length
        + record.filter((r) => r.bottom > Math.min(innerHeight, turn.bottom) + 0.5 || r.top < turn.top - 0.5).length;
      const bar = ["ask", "decision-bar"].map((id) => document.getElementById(id)).find((el) => el.getClientRects().length);
      const b = bar && bar.getBoundingClientRect();
      const askOut = Boolean(b) && (b.bottom > innerHeight + 0.5 || b.top < story.bottom - 0.5);
      // At the decision every option shows in full above the bar that asks for it (Vici: the bar never
      // covers what it asks about).
      const covered = bar && bar.id === "decision-bar" ? [...document.querySelectorAll(".opt")].filter((el) => el.getBoundingClientRect().bottom > Math.min(story.bottom, b.top) + 0.5 || el.getBoundingClientRect().top < story.top).length : 0;
      const done = bar && bar.id === "ask" && bar.dataset.state === "done";
      const by = document.querySelector(".vc-screen__foot .vc-byline").getBoundingClientRect();
      const fn = document.querySelector(".foot-note").getBoundingClientRect();
      const footerOverlap = by.bottom > innerHeight + 0.5 || (fn.right > by.left + 0.5 && by.right > fn.left + 0.5 && fn.bottom > by.top + 0.5 && by.bottom > fn.top + 0.5);
      // One band: the name, the steps and the buttons side by side, and the buttons on one line.
      const parts = [".vc-header__brand", ".vc-stepper", ".vc-header__actions"].map((sel) => document.querySelector(sel).getBoundingClientRect());
      const mids = [...document.querySelector(".vc-header__actions").children].filter((c) => c.getClientRects().length).map((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; });
      const buttonsOneLine = Math.max(...mids) - Math.min(...mids) < 4;
      return {
        page: se.scrollHeight > innerHeight + 1 || se.scrollWidth > innerWidth + 1,
        lawsCut, cut, lawOut, hidden, askOut, covered, asking: Boolean(bar) && !done, done, footerOverlap, buttonsOneLine, oneRow: Math.max(...parts.map((r) => r.top)) < Math.min(...parts.map((r) => r.bottom))
      };
    });
    // Every size in both languages, light and dark; the tightest size once more with text set 1 % of an
    // em wider, as another browser may set it: CI's Chromium needed that room where Chrome here did not.
    const runs = [];
    for (const [width, height] of VIEWPORTS) for (const lang of ["en", "de"]) for (const theme of ["light", "dark"]) runs.push({ width, height, lang, theme, wider: false });
    for (const lang of ["en", "de"]) runs.push({ width: 1280, height: 720, lang, theme: "light", wider: true });
    for (const { width, height, lang, theme, wider } of runs) {
      {
        {
          const { page, ctx, errors } = await open(`?guide=0&lang=${lang}`, { width, height, theme });
          if (wider) await page.evaluate(() => { document.documentElement.style.letterSpacing = "0.01em"; });
          const problems = [];
          const states = [...IDS.map((id, i) => [id, i, null]), ["decided", 4, "merge"]];
          for (const [name, i, decision] of states) {
            await page.evaluate(([n]) => window.dutyRadar.goTo(n), [i]);
            if (decision) await decideOn(page, decision);
            await page.waitForTimeout(950);
            const m = await measure(page);
            if (name === "twice") {
              // A list opened beside the story: inside the screen, below the steps, the law map still in view.
              await page.click('#story-text button.count[data-open="clusters"]');
              await page.waitForFunction(() => document.getElementById("panel")?.dataset.ready === "true", null, { timeout: 8000 });
              const fit = await page.evaluate(() => {
                const p = document.getElementById("panel").getBoundingClientRect();
                const steps = document.querySelector(".vc-screen__head").getBoundingClientRect();
                const map = document.querySelector(".stage").getBoundingClientRect();
                const se = document.scrollingElement;
                return { inside: p.top >= steps.bottom - 0.5 && p.bottom <= innerHeight + 0.5 && p.right <= innerWidth + 0.5 && p.left >= 0, mapInView: p.left >= map.right - 1, page: se.scrollHeight > innerHeight + 1 || se.scrollWidth > innerWidth + 1 };
              });
              if (!fit.inside) problems.push("the list leaves the screen or covers the claim and the key figures");
              if (!fit.mapInView) problems.push("the list covers the law map");
              if (fit.page) problems.push("the page scrolls with a list open");
              if (theme === "light" && !wider) await page.screenshot({ path: path.join(out, `${width}x${height}-${lang}-list.png`) });
              await page.keyboard.press("Escape");
            }
            if (m.page) problems.push(`${name}: the page scrolls`);
            // At 1280 × 720 the map may scroll inside its exhibit (Vici 2.0's screen); from 1366 × 768 every law shows.
            if (m.lawsCut && !(width <= 1280 && height <= 720)) problems.push(`${name}: ${m.lawsCut} law(s) of the map out of view`);
            if (m.cut.length) problems.push(`${name}: cut text ${m.cut.join(", ")}`);
            if (m.lawOut.length) problems.push(`${name}: a law's count leaves its tile (${m.lawOut.join(", ")})`);
            if (m.hidden) problems.push(`${name}: ${m.hidden} decision button(s) out of view`);
            if (m.askOut) problems.push(`${name}: the decision bar is out of view`);
            if (m.covered) problems.push(`${name}: ${m.covered} option(s) not in full above the decision's bar`);
            if (m.asking === (name === "decided")) problems.push(`${name}: ${m.asking ? "a bar still asks after the decision" : "no bar asks"}`);
            if (m.done !== (name === "decided")) problems.push(`${name}: ${m.done ? "the bar says it is over before the decision" : "no bar says the story is over"}`);
            if (!m.oneRow) problems.push(`${name}: the band wraps to a second row`);
            if (!m.buttonsOneLine) problems.push(`${name}: the band's buttons wrap`);
            if (m.footerOverlap) problems.push(`${name}: the byline leaves the screen or runs into the foot's note`);
            if (theme === "light" && !wider && (name === "twice" || name === "decide" || name === "decided")) await page.screenshot({ path: path.join(out, `${width}x${height}-${lang}-${name}.png`) });
          }
          check(!problems.length && !errors.length, `layout: ${width} × ${height}, ${lang.toUpperCase()}, ${theme}${wider ? ", text 1 % wider" : ""}: five steps and a decision fit the screen: no page scroll, the band on one row, the laws, the options and the decision's button in view, the bar and the byline on the screen${problems.length ? `; ${problems.join("; ")}` : ""}${errors.length ? `; errors: ${errors.join("; ")}` : ""}`);
          await ctx.close();
        }
      }
    }
    // A phone: the page reflows and scrolls down, never sideways, and the sentence under the header keeps
    // clear of the byline (in German, whose sentence is the longest).
    const { page, ctx } = await open("?guide=0&lang=de", { width: 375, height: 812 });
    const sideways = [];
    const pinned = [];
    for (const [i] of IDS.entries()) {
      await page.evaluate((n) => window.dutyRadar.goTo(n), i);
      await page.waitForTimeout(400);
      if (await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1)) sideways.push(IDS[i]);
      // The bar keeps to the bottom of the screen at the top of the page, and at the end of the page it
      // leaves the step's last line in view above it.
      pinned.push(await page.evaluate(async () => {
        const bar = document.getElementById("turn");
        window.scrollTo(0, 0);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const top = bar.getBoundingClientRect();
        window.scrollTo(0, document.scrollingElement.scrollHeight);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const end = bar.getBoundingClientRect();
        const story = [...document.getElementById("story").children].filter((el) => el.getClientRects().length && !el.contains(bar) && el !== bar);
        const lastLine = Math.max(...story.map((el) => el.getBoundingClientRect().bottom));
        window.scrollTo(0, 0);
        return Math.abs(top.bottom - innerHeight) <= 1 && Math.abs(end.bottom - innerHeight) <= 1 && lastLine <= end.top + 0.5;
      }));
    }
    await page.evaluate(() => window.dutyRadar.goTo(4));
    await page.locator('#evidence input[name="choice"][value="merge"]').scrollIntoViewIfNeeded();
    await decideOn(page, "merge");
    // The byline ends the page, above the bar fixed to the bottom of the window.
    const footer = await page.evaluate(async () => {
      window.scrollTo(0, document.scrollingElement.scrollHeight);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const by = document.querySelector(".vc-screen__foot .vc-byline").getBoundingClientRect();
      const bar = document.getElementById("turn").getBoundingClientRect();
      const note = document.querySelector(".strip-note").getBoundingClientRect();
      return { overlap: by.bottom > bar.top + 0.5, width: Math.round(note.width) };
    });
    check(!sideways.length && (await view(page)).decision === "merge" && !footer.overlap && footer.width >= 300, `layout: at 375 px the page reflows without sideways scrolling, the decision can be taken, the sentence under the claim is ${footer.width} px wide and the byline ends the page above the bar${sideways.length ? `; sideways in ${sideways.join(", ")}` : ""}${footer.overlap ? "; the bar covers the byline" : ""}`);
    check(pinned.every(Boolean), `layout: at 375 px the bar that asks keeps to the bottom of the screen at every step and leaves the end of the step in view above it (${pinned.map((x) => (x ? "✓" : "✗")).join("")})`);
    await page.screenshot({ path: path.join(out, "375-decided.png"), fullPage: true });
    await ctx.close();
  }
} finally {
  await browser.close();
  await server.close();
}

let failed = 0;
for (const [ok, what] of results) { console.log(`${ok ? "PASS" : "FAIL"}  ${what}`); if (!ok) failed += 1; }
console.log(`(screenshots in ${out})`);
if (failed) { console.log(`\n${failed} of ${results.length} checks failed.`); process.exit(1); }
console.log(`\nAll ${results.length} checks passed.\nSHOWCASE OK`);

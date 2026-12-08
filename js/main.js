// Starts the prototype: reads data/story.js, draws the first step and lets the presenter walk the five
// steps by click, key or address (?step=reads). Nothing moves on by itself. Under the exhibits Vici's
// decision bar says what the page waits for and holds the one button, which names the next step and goes
// there; the page waits on every step. The decision at the last step is taken once, by the person at the
// screen, and then the bar offers a new start. Every count opens what it counts beside the story and marks
// its laws on the map; a law picked on the map says in the story how it relates to the step. English |
// Deutsch in the band switches every word without a reload, and the address keeps the choice (?lang=de).

import { STEP_IDS, CHOICES, factsOf, countsOf, words } from "./story.js";
import { t, applyCopy } from "./copy.js";
import { fillFigures, fillTerms, drawStepLabels, drawKpis, createLawMap, drawEvidence, drawStory, lawsOf } from "./view.js";
import { createPanel } from "./panel.js";
import { loadInventory } from "./lists.js";

/** On arriving at Reading and Matching by Next, the law map replays the agent's work of the step before, in
 *  real milliseconds, and stops at the end of the step: nothing moves to another step by itself. Under
 *  reduced motion, or when a step is reached any other way, the step shows its end state at once. ?speed=2
 *  to 20 replays faster, for rehearsals and the tests. */
const REPLAY_MS = [3000, 2000];
const SPEED = Math.min(20, Math.max(1, Number(new URL(window.location.href).searchParams.get("speed")) || 1));
const LAST = STEP_IDS.length - 1;
const $ = (id) => document.getElementById(id);
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

boot().catch((err) => failBoot(err));

async function boot() {
  const D = window.DUTY_RADAR;
  if (!D) throw new Error("data/story.js did not load. Deploy it next to index.html and reload.");
  const F = factsOf(D);
  // The funnel, the target's counts and the duty types by addressee come from the inventory (A2, A3), so it
  // loads before the first screen; without it the page still starts and leaves those counts out.
  try { F.counts = countsOf(await loadInventory()); } catch (err) { console.warn("[Duty Radar] data/inventory.js did not load:", err); }
  const map = createLawMap(F);
  fillFigures(F);
  fillTerms(F);

  const ui = {
    play: $("play"),
    back: $("back"),
    ask: $("ask"),
    steps: [...document.querySelectorAll("#steps .vc-step")].map((li) => ({ li, button: li.querySelector("button"), id: li.dataset.step })),
    langs: [...document.querySelectorAll(".lang-option")],
    announce: $("announce")
  };
  // replay: the map's replay of the step before, from 0 to 1, while the agent's work of that step is shown
  // on the map after Next; null once it has ended, or when there is none.
  const state = { index: 0, replay: null, decision: null, choice: null, raf: 0, lang: document.documentElement.dataset.lang === "de" ? "de" : "en" };
  let w = words(F, state.lang);

  // ---- drawing

  /** The map draws the step before at its replay's progress while the replay runs, else the step itself. */
  const drawMap = () => (state.replay ? map.draw(state.index - 1, state.replay.p, w) : map.draw(state.index, 0, w));

  function draw({ story = false } = {}) {
    drawKpis(F, w, state.index, state.decision);
    drawMap();
    drawEvidence(F, w, state.index, 0, state.decision, state.choice);
    if (story) drawStory(F, w, state.index, state.decision, map.selected);
    ui.steps.forEach((b, i) => {
      b.li.classList.toggle("vc-step--current", i === state.index);
      b.li.classList.toggle("vc-step--done", i < state.index);
      for (const el of [b.li, b.button]) i === state.index ? el.setAttribute("aria-current", "step") : el.removeAttribute("aria-current");
    });
  }

  /** The bar: what the page waits for, in words, and the one button, which names the step it goes to. At the
   *  last step the decision asks instead, until the person has decided; then the story is over and the bar
   *  offers a new start. Back goes a step back from the second step on. */
  function drawAsk() {
    const done = state.index === LAST && Boolean(state.decision);
    ui.ask.hidden = state.index === LAST && !done;
    ui.ask.dataset.state = done ? "done" : "waiting";
    ui.back.hidden = state.index === 0;
    $("back-text").textContent = w.ask.back;
    ui.play.classList.toggle("vc-button--secondary", done);
    for (const [name, on] of [["vc-icon--refresh", done], ["vc-icon--chevron-right", !done]]) ui.play.querySelector(".next-icon").classList.toggle(name, on);
    if (done || !ui.ask.hidden) {
      $("ask-lead").textContent = done ? w.ask.done : w.ask.turn;
      $("ask-what").textContent = done ? w.ask.over : w.steps[STEP_IDS[state.index]].ask;
      ui.play.querySelector(".next-text").textContent = done ? w.ask.again : w.ask.next(w.steps[STEP_IDS[state.index + 1]].label);
    }
    // The button to press draws the eye with Vici's vc-attention where the page waits for the person.
    attend(!done && !ui.ask.hidden);
    drawDecide();
  }

  /** The decision's one button takes the name of the option chosen above it; until then it says what it
   *  does. The three options weigh the same: none is chosen for the person (A4c). */
  function drawDecide() {
    $("decide-label").textContent = t(state.lang, state.choice ? `decide.${state.choice}` : "decide.record");
    if ($("decision-ask").dataset.state && (state.choice || state.index !== LAST)) { delete $("decision-ask").dataset.state; $("decision-ask").querySelector("[data-i18n]:not(strong)").textContent = t(state.lang, "decide.ask"); }
  }

  function attend(on) {
    ui.play.classList.remove("vc-attention");
    if (!on) return;
    // A reflow between removing and adding the class starts its pulses again.
    void ui.play.offsetWidth;
    ui.play.classList.add("vc-attention");
  }

  const announce = (s = w.steps[STEP_IDS[state.index]]) => { ui.announce.textContent = `${t(state.lang, "step")} ${state.index + 1}, ${s.label}. ${s.title}.`; };

  function address(params) {
    const url = new URL(window.location.href);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    window.history.replaceState(null, "", url);
  }

  // ---- moving between steps: only by the person's click, key or address

  function goTo(index, { quiet = false, replay = false } = {}) {
    const had = document.activeElement === ui.play ? "next" : document.activeElement === ui.back ? "back" : null;
    const hadInMain = Boolean(document.activeElement?.closest?.("main"));
    stopReplay();
    panel.close();
    state.index = Math.max(0, Math.min(LAST, index));
    draw({ story: true });
    drawAsk();
    // The bar's Next goes at the decision; the focus moves to the story rather than to a decision button, so
    // a repeated Enter can't approve an option by accident.
    // Back keeps the focus until it goes at the first step, where Next takes it.
    if ((had && ui.ask.hidden) || (hadInMain && !document.activeElement?.closest?.("main"))) $("story").focus({ preventScroll: true });
    else if (had === "back" && ui.back.hidden) ui.play.focus({ preventScroll: true });
    if (!quiet) announce();
    address({ step: STEP_IDS[state.index] });
    if (replay) startReplay();
  }

  /** The map replays the agent's work of the step before and stops at this step's end state. */
  function startReplay() {
    const from = state.index - 1;
    if (from < 0 || from >= REPLAY_MS.length || reducedMotion()) return;
    const duration = REPLAY_MS[from] / SPEED;
    const startedAt = performance.now();
    state.replay = { p: 0 };
    drawMap();
    const frame = (now) => {
      if (!state.replay) return;
      state.replay.p = Math.min(1, (now - startedAt) / duration);
      if (state.replay.p >= 1) { stopReplay(); return; }
      drawMap();
      state.raf = requestAnimationFrame(frame);
    };
    state.raf = requestAnimationFrame(frame);
  }

  function stopReplay() {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
    if (state.replay) { state.replay = null; drawMap(); }
  }

  function restart() {
    state.decision = state.choice = null;
    map.select(null);
    goTo(0);
  }

  /** Next: the bar's button. It goes to the next step, which waits there; once decided it starts again. */
  function next() {
    if (state.index === LAST && state.decision) { restart(); return; }
    if (state.index < LAST) goTo(state.index + 1, { replay: true });
  }

  function decide(choice) {
    if (state.index !== LAST || state.decision || !CHOICES.includes(choice)) return;
    state.decision = choice;
    state.choice = choice;
    draw({ story: true });
    drawAsk();
    ui.announce.textContent = `${w.decided[choice].title}. ${w.decided[choice].text}`;
    $("decision-outcome").focus({ preventScroll: true });
  }

  // ---- the language

  function setLang(lang, { remember = true } = {}) {
    if (lang !== "en" && lang !== "de") return;
    state.lang = lang;
    w = words(F, lang);
    const root = document.documentElement;
    root.setAttribute("lang", lang === "de" ? "de" : "en-GB");
    root.dataset.lang = lang;
    applyCopy(lang);
    drawStepLabels(w);
    for (const b of ui.langs) b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    for (const b of document.querySelectorAll("[data-vc-guide-open]")) b.hidden = b.dataset.vcGuideOpen !== `guide-${lang}`;
    draw({ story: true });
    drawAsk();
    panel.redraw();
    if (remember) {
      // js/lang.js is the one file that keeps the language choice (dr.lang), the only key besides Vici's.
      window.dutyRadarLang?.remember(lang);
      address({ lang });
    }
  }

  // ---- what a count counts, beside the story

  let still = false; // after a list closes, the focus and pointer it hands back mark nothing until the user moves or types
  const panel = createPanel({
    F,
    getState: () => ({ lang: state.lang, index: state.index, w, decision: state.index === LAST ? state.decision : null }),
    onMark: (kind) => { still = !kind; map.mark(kind ? lawsOf(F, kind) : []); },
    onSelect: (id) => { map.select(id); drawStory(F, w, state.index, state.decision, id); },
    onGo: (index) => goTo(index)
  });
  // A count opens what it counts; while nothing is open, pointing at it or focusing it marks its laws.
  document.addEventListener("click", (e) => {
    const el = e.target instanceof Element ? e.target.closest("[data-open]") : null;
    if (!el || document.querySelector("dialog.vc-guide[open]")) return;
    e.preventDefault(); stopReplay(); panel.open(el.dataset.open, el);
  });
  const preview = (e, on) => {
    const el = e.target instanceof Element ? e.target.closest("button.count[data-open], button.kpi[data-open]") : null;
    if (el && !panel.isOpen() && !(on && still)) map.mark(on ? lawsOf(F, el.dataset.open) : []);
  };
  for (const [type, on] of [["pointerover", true], ["focusin", true], ["pointerout", false], ["focusout", false]]) document.addEventListener(type, (e) => preview(e, on));
  for (const t of ["pointermove", "keydown"]) document.addEventListener(t, () => { still = false; }, true);

  // ---- wiring

  ui.play.addEventListener("click", next);
  ui.back.addEventListener("click", () => goTo(state.index - 1));
  $("restart").addEventListener("click", restart);
  ui.steps.forEach((b, i) => b.button.addEventListener("click", () => goTo(i)));
  // The decision: a radio above chooses, the bar's one button records. Pressed with nothing chosen, it
  // says so and takes the focus to the options.
  $("evidence").addEventListener("change", (e) => {
    if (!(e.target instanceof HTMLInputElement) || e.target.name !== "choice" || !CHOICES.includes(e.target.value)) return;
    state.choice = e.target.value;
    drawDecide();
  });
  $("decide").addEventListener("click", () => {
    if (state.choice) { decide(state.choice); return; }
    ui.announce.textContent = t(state.lang, "decide.first");
    $("decision-ask").querySelector("[data-i18n]:not(strong)").textContent = t(state.lang, "decide.first");
    $("decision-ask").dataset.state = "first";
    $("evidence").querySelector('input[name="choice"]')?.focus();
  });
  for (const b of ui.langs) b.addEventListener("click", () => setLang(b.dataset.lang));
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector("dialog.vc-guide[open]")) return;
    const target = e.target;
    if (panel.isOpen() && e.key === "Escape") { e.preventDefault(); panel.close(); return; }
    // Inside the panel the keys belong to the list: its buttons, filters and links.
    if (target instanceof HTMLElement && target.closest("#panel, input, textarea, select, [contenteditable]")) return;
    const onControl = target instanceof HTMLElement && target.closest("button, a");
    // Space goes to the next step; at the last step it does nothing, so it can neither decide nor start over.
    if (e.key === " " && !onControl) { e.preventDefault(); if (state.index < LAST) next(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); goTo(state.index + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(state.index - 1); }
    else if (e.key === "Home") { e.preventDefault(); restart(); }
    else if (/^[1-5]$/.test(e.key) && (!onControl || target.closest("#steps"))) { e.preventDefault(); goTo(Number(e.key) - 1); } // not on a control (WCAG 2.1.4)
  });
  // The guide that opens on start hands focus to the step's next move when Start closes it. Opened from
  // the band's button, it closes back onto that button, as Vici returns it.
  let guideFromButton = false;
  document.addEventListener("click", (e) => { if (e.target.closest?.("[data-vc-guide-open]")) guideFromButton = true; }, true);
  document.addEventListener("vc:guideclose", (e) => {
    if (!e.target?.id?.startsWith("guide-")) return;
    if (!guideFromButton) setTimeout(() => (ui.ask.hidden ? $("story") : ui.play).focus(), 0);
    guideFromButton = false;
  });

  // Below 1000 px the bar is fixed to the bottom of the window, and the page keeps room for it.
  const bar = $("turn");
  new ResizeObserver(() => {
    const fixed = getComputedStyle(bar).position === "fixed";
    document.body.style.setProperty("--ask-room", fixed ? `${Math.ceil(bar.getBoundingClientRect().height)}px` : "0px");
  }).observe(bar);

  setLang(state.lang, { remember: false });
  const asked = STEP_IDS.indexOf(new URL(window.location.href).searchParams.get("step"));
  goTo(Math.max(0, asked), { quiet: true });
  document.documentElement.dataset.boot = "ready";
  window.dutyRadar = { F, state, goTo, next, stopReplay, decide, setLang, restart, openPanel: (kind) => panel.open(kind), closePanel: () => panel.close() };
  hideBoot();
}

function hideBoot() {
  const el = document.getElementById("boot");
  if (el) { el.dataset.state = "done"; setTimeout(() => el.remove(), 400); }
}

function failBoot(err) {
  console.error("[Duty Radar] Start-up failed:", err);
  const el = document.getElementById("boot");
  if (!el) return;
  el.dataset.state = "failed";
  const [status, detail] = ["boot-status", "boot-detail"].map((id) => document.getElementById(id));
  if (status) status.textContent = document.documentElement.dataset.lang === "de" ? "Pflichten-Radar konnte nicht starten." : "Duty Radar could not start.";
  if (detail) Object.assign(detail, { textContent: String(err?.message || err), hidden: false });
}

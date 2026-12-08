// The panel beside the story (DR-03): what a count counts, the ladder of terms (DR-01), the comparison of
// the two duties (DR-05) and where a euro figure comes from (DR-06). A Vici dialog, not modal, over the
// story column so the law map and the key figures stay in view; the comparison takes more room. Keyboard
// first: it takes focus when it opens, Esc or the close button closes it, and focus returns to the count
// that opened it. data-ready says when its list is complete, for the tests.

import { explain } from "./explain.js";
import { STEP_IDS } from "./story.js";
import { loadInventory, drawDuties, drawDiscarded, drawClusters, drawLaws } from "./lists.js";
import { partsHtml, setBars } from "./view.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const link = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}<span class="vc-icon vc-icon--external" aria-hidden="true"></span></a>`;

const count = (open, text) => `<button type="button" class="count" aria-haspopup="dialog" aria-controls="panel" data-open="${esc(open)}">${esc(text)}</button>`;
const lawWords = (ws) => ws.map((w) => `<q lang="de">${esc(w)}</q>`).join(", ");
/** A line that defines a term (<dfn>, as the glossary asks) or says something about it. */
const noteHtml = (nt) => `<p class="rung-def">${nt.word ? `${nt.term ? `<dfn data-term="${nt.term}">${esc(nt.word)}</dfn>` : `<strong>${esc(nt.word)}</strong>`}: ` : ""}${esc(nt.text)}</p>`;

/** The six duty types (A2): what a business does, the law's words, how many at businesses and the administration. */
function typesHtml(x, rows, lang) {
  const n = (v) => new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB").format(v);
  const at = (t, a, v) => (v ? count(`duties:${t}:${a}`, n(v)) : n(v));
  return `<div class="vc-table-wrap"><table class="vc-table vc-table--compact types"><thead><tr>${x.typeHeads.map((h, i) => `<th scope="col"${i >= 3 ? ' class="vc-num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>
    ${rows.map((r) => `<tr data-type="${r.type}"><th scope="row">${r.dfn ? `<dfn data-term="${r.dfn}">${esc(r.name)}</dfn>` : esc(r.name)} ${count(`duties:${r.type}`, n(r.total))}</th><td>${esc(r.does)}</td><td class="type-words">${lawWords(r.words)}${r.also ? `; ${esc(r.also)} ${lawWords(r.alsoWords)}` : ""}</td><td class="vc-num">${r.by ? at(r.type, "wirtschaft", r.by.wirtschaft) : "…"}</td><td class="vc-num">${r.by ? at(r.type, "verwaltung", r.by.verwaltung) : "…"}</td><td class="vc-num type-target">${esc(r.target || "–")}</td></tr>`).join("")}
  </tbody></table></div>`;
}

/** The ladder: one rung per term, its count opening what it counts, the rungs of this step marked, and the
 *  rung a count asked for (ladder:<rung>) marked as that count's. */
function ladderHtml(x, index, lang, chosen = null) {
  return `<ol class="ladder">${x.ladder.map((r) => `<li class="rung" data-rung="${r.id}" data-current="${r.steps.includes(index)}" data-chosen="${r.id === chosen}">
    <span class="rung-count">${count(r.open, r.count)}</span>
    <div class="rung-words"><p class="rung-term">${r.dfn ? `<dfn data-term="${r.dfn}">${esc(r.term)}</dfn>` : esc(r.term)}</p><p class="rung-def">${esc(r.def)}</p>
      ${r.sub && !r.table ? `<p class="rung-sub">${r.sub.map((s) => count(s.open, s.text)).join(" ")}</p>` : ""}
      ${(r.notes || []).map(noteHtml).join("")}
      ${r.rules ? `<ol class="rules">${r.rules.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}</div>
    ${r.table ? `<div class="rung-table">${typesHtml(x, r.table, lang)}</div>` : ""}
  </li>`).join("")}</ol>`;
}

/** A law quote with its section, linked, and an English line on English screens. */
const quoteHtml = (x, q) => `<blockquote class="quote" data-quote="${q.id}" lang="de"><a class="section-link" href="${esc(q.url)}" target="_blank" rel="noopener">${esc(x.legal(`${q.section} ${q.abbr}`))}</a> <span class="quote-text">${esc(q.text)}</span>${q.cut ? `<span class="quote-cut" aria-label="${esc(x.compare.cut)}"> …</span>` : ""}</blockquote>${q.en ? `<p class="quote-en">${esc(q.en)}</p>` : ""}`;

/** The criteria a cut must meet (A3), each with what is known now: shown, assumed or open. */
function criteriaHtml(x, decision) {
  return `<p class="derive-h">${esc(x.compare.criteriaTitle)}</p><ol class="criteria">${x.compare.criteria(decision).map((k) => `<li data-criterion="${k.id}" data-status="${k.status}"><span class="kind status" data-kind="${k.status}">${esc(k.statusLabel)}</span> <strong>${esc(k.name)}</strong> ${esc(k.text)}${k.quote ? quoteHtml(x, k.quote) : ""}</li>`).join("")}</ol>`;
}

/** The two duties side by side, from the law's text, after the criteria and the readings (DR-05, A3). */
function compareHtml(x, decision) {
  const c = x.compare;
  const cell = (cl) => `${(cl.quotes || []).map((q) => quoteHtml(x, q)).join("")}${cl.text ? `<p class="cell-text">${esc(cl.text)}</p>` : ""}`;
  return `${criteriaHtml(x, decision)}<div class="vc-table-wrap"><table class="compare">
    <thead><tr><th scope="col"><span class="vc-visually-hidden">${esc(c.title[0])}</span></th>${["A", "B"].map((k) => `<th scope="col" data-pair="${k}"><span class="pair-mark" aria-hidden="true">${k}</span> ${esc(c.pair[k])}</th>`).join("")}</tr></thead>
    <tbody>${c.rows.map((r) => `<tr data-row="${r.id}"><th scope="row">${esc(r.label)}</th>${r.wide ? `<td colspan="2">${cell(r.cells[0])}</td>` : r.cells.map((cl) => `<td>${cell(cl)}</td>`).join("")}</tr>`).join("")}
      <tr data-row="auskunft"><th scope="row"></th><td colspan="2"><p class="cell-text">${partsHtml(c.auskunft)}</p></td></tr></tbody>
  </table></div><p class="panel-note">${esc(c.official)} ${esc(c.voice)}</p>`;
}

/** What an option does before its figure (A4, R3): what happens, an example, the duties, the rulebook or
 *  register, who would act, what is assumed or open. */
function infoHtml(x, info) {
  const H = info.heads;
  return `<div class="option-info">
    <p class="info-happens"><strong>${esc(H.happens)}:</strong> ${esc(info.happens)}</p>
    <p class="info-example"><span class="vc-tag vc-tag--sm">${esc(H.example)}</span> ${esc(info.example)}</p>
    <p class="derive-h">${esc(H.duties)}</p>
    <ul class="info-duties">${info.duties.map((d) => `<li><span class="pair-mark" aria-hidden="true">${d.mark}</span> <a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(x.legal(`${d.name} ${d.section} `).trim())}<span class="vc-icon vc-icon--external" aria-hidden="true"></span></a>: ${esc(d.role)}</li>`).join("")}</ul>
    <p class="derive-h">${esc(info.basisLabel)}</p>
    <p>${esc(info.basis)}</p>
    ${info.sources ? `<ul class="sources">${info.sources.map((s) => `<li>${link(s.url, s.text)}</li>`).join("")}</ul>` : ""}
    ${info.reason ? `<p>${esc(info.reason)}</p>` : ""}
    ${(info.quotes || []).map((q) => quoteHtml(x, q)).join("")}
    ${info.today ? `<p>${esc(info.today)}</p>` : ""}
    ${info.wording ? `<p class="derive-h">${esc(H.draft)}</p><blockquote class="law-text" lang="de">${esc(x.legal(info.wording))}</blockquote>` : ""}
    ${info.note ? `<p class="dossier-check">${esc(info.note)}</p>` : ""}
    ${info.real ? `<p class="info-real">${link(info.real.url, info.real.text)}</p>` : ""}
    <p class="derive-h">${esc(H.actors)}</p>
    <p>${esc(info.actors)}</p>
    <p class="assumed">${esc(info.open)} ${count("compare", H.compare)}</p>
  </div>`;
}

/** An option: what it does (A4), then where its euro figure comes from (DR-06). */
function deriveHtml(x, type) {
  const d = x.derive(type);
  if (d.keep) return `<div class="derive">${infoHtml(x, d.info)}</div>`;
  return `<div class="derive">${infoHtml(x, d.info)}
    <p class="derive-h derive-price" id="price">${esc(d.priceTitle)}</p>
    <p class="formula">${esc(d.formula)}</p>
    <p class="assumed">${esc(d.assumed)}</p>
    <ol class="steps">${d.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    ${type === "merge" ? `<p class="merged">${esc(d.merged)}</p>` : ""}
    <div class="vc-table-wrap"><table class="vc-table vc-table--compact inputs"><thead><tr>${d.heads.map((h, i) => `<th scope="col"${i === 1 ? ' class="vc-num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>
      ${d.inputs.map((i) => `<tr data-input="${i.id}"><th scope="row">${esc(i.name)}</th><td class="vc-num">${esc(i.value)}</td><td><span class="kind" data-kind="${i.kind}">${esc(i.kindLabel)}</span></td><td class="input-source">${i.link ? link(i.link, i.source) : esc(i.source)}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="derive-h">${esc(d.partsTitle)}</p>
    <ol class="parts">${d.parts.map((p) => `<li>${esc(p.name)}: ${esc(String(p.minutes))} min</li>`).join("")}</ol>
    <p class="rounding">${esc(d.rounding)}</p>
    ${d.sensitivity.length ? `<p class="derive-h" id="sensitivity">${esc(d.sensTitle)}</p><p class="sens-note">${esc(d.sensNote)}</p>
    <table class="sensitivity"><tbody>${d.sensitivity.map((r) => `<tr data-share="${r.share}"><th scope="row">${esc(r.label)}</th><td class="vc-num">${esc(r.value)}</td><td class="sens-cell"><span class="sens-bar" data-p="${r.share}"></span></td></tr>`).join("")}</tbody></table>` : ""}
    <p class="calibration">${esc(d.calibration)}</p>
    <ul class="sources">${d.sources.map((s) => `<li>${link(s.url, s.text)}</li>`).join("")}</ul>
    <p class="panel-note">${esc(d.engines)}</p>
  </div>`;
}

/** The three options with what each does and the draft wording; each euro opens its option. */
function optionsHtml(F, x, w) {
  return `<ol class="options-list">${F.D.options.map((o) => `<li class="option" data-type="${o.type}">
    <p class="option-head"><strong>${esc(w.evidence.option[o.type].name)}</strong> ${count(`derive:${o.type}`, `${o.net ? `${w.kpi.stake.upTo} ` : ""}${w.money(-o.net)}`)}</p>
    <p>${esc(x.option[o.type])} ${esc(w.evidence.option[o.type].detail)}.</p>
    ${o.wording ? `<blockquote class="law-text" lang="de">${esc(x.legal(o.wording))}</blockquote>` : ""}
    ${o.type === "merge" ? `<p class="dossier-check">${esc(w.evidence.reach)}</p>` : o.type === "register_retrieval" ? `<p class="dossier-check">${esc(w.evidence.registerName)}</p>` : ""}
  </li>`).join("")}</ol>`;
}

/** The panel: open(kind, from) with a kind such as "law:milog" or "derive:merge"; close(); redraw(). */
export function createPanel({ F, getState, onMark, onSelect, onGo }) {
  const dlg = $("panel");
  let opener = null;
  let current = null;
  let token = 0;

  function place() {
    // The comparison and the ladder, with its table of duty types, take more room.
    const wide = current === "compare" || current?.startsWith("ladder");
    const top = document.querySelector(".vc-screen__head").getBoundingClientRect().bottom;
    const story = $("story").getBoundingClientRect();
    dlg.style.setProperty("--panel-top", `${Math.round(top)}px`);
    dlg.style.setProperty("--panel-left", `${Math.round(wide ? Math.max(story.left - story.width * 0.55, story.left * 0.4) : story.left)}px`);
  }

  async function draw(kind, settled = Promise.resolve()) {
    const mine = ++token;
    const { lang, index, w, decision } = getState();
    const x = explain(F, lang);
    const [k, arg, arg2] = kind.split(":");
    const body = $("panel-body");
    // A count opens its list at the top, never where the last list was left.
    body.scrollTop = 0;
    dlg.dataset.kind = kind;
    dlg.dataset.ready = "false";
    let title = [];
    const set = ([t, sub]) => { $("panel-title").textContent = t; $("panel-sub").innerHTML = sub ? partsHtml(sub) : ""; };
    if (k === "ladder") {
      title = x.title.ladder;
      body.innerHTML = ladderHtml(x, index, lang, arg || null);
      // A count of the chain opens the ladder at its own rung (A2); from step 3 on, the ladder opens at the
      // current step's rungs, which sit below the first screenful.
      const rung = arg ? body.querySelector(`.rung[data-rung="${arg}"]`) : index >= 2 ? body.querySelector('.rung[data-current="true"]') : null;
      if (rung) body.scrollTop = Math.max(0, rung.getBoundingClientRect().top - body.getBoundingClientRect().top - 12);
    }
    else if (k === "compare") { title = x.compare.title; body.innerHTML = compareHtml(x, decision); }
    else if (k === "derive") {
      title = x.title.derive(arg === "businesses" ? "merge" : arg);
      body.innerHTML = deriveHtml(x, arg === "businesses" ? "merge" : arg);
      // The count of businesses opens the derivation at its own row, marked as the chosen count's.
      const row = arg === "businesses" ? body.querySelector('[data-input="businesses"]') : null;
      if (row) { row.dataset.current = "true"; body.scrollTop = Math.max(0, row.getBoundingClientRect().top - body.getBoundingClientRect().top - 12); }
    }
    else if (k === "options") { title = x.title.options; body.innerHTML = optionsHtml(F, x, w); }
    else {
      body.innerHTML = `<p class="panel-note">${esc(x.lists.loading)}</p>`;
      const norm = k === "law" ? F.D.norms.find((n) => n.id === arg) : null;
      set(k === "law" ? x.title.law({ ...norm, title: norm.title }, norm.clustered) : x.title[k === "clusters" ? "clusters" : k] || x.title.duties);
      let inv;
      try { inv = await loadInventory(); } catch { body.innerHTML = `<p class="vc-alert vc-alert--danger">${esc(x.lists.failed)}</p>`; return; }
      if (mine !== token) return;
      if (k === "law") {
        title = x.title.law(inv.laws.find((l) => l.id === arg), norm.clustered);
        title = [title[0], [...title[1], ` · ${w.relation(norm, index)}`]];
        await drawDuties(body, inv, x, lang, { law: arg });
      } else if (k === "duties") { title = x.title.duties; await drawDuties(body, inv, x, lang, { pressed: [arg && `type:${arg}`, arg2 && `addressee:${arg2}`].filter(Boolean) }); if (arg === "MELDEPFLICHT" && !arg2) body.insertAdjacentHTML("afterbegin", `<p class="panel-check" data-cut="${decision || ""}">${esc(x.lists.cut(decision))}</p>`); }
      else if (k === "flagged") { title = x.title.flagged; await drawDuties(body, inv, x, lang, { flagged: true }); }
      else if (k === "discarded") { title = x.title.discarded; await drawDiscarded(body, inv, x, lang); }
      else if (k === "clusters") { title = x.title.clusters; await drawClusters(body, inv, x, lang, { pressed: arg === "core" ? "shared:core" : null }); }
      else if (k === "laws") { title = x.title.laws; drawLaws(body, inv, x, F.D.families.map((f) => ({ name: w.evidence.topic(f.id, f.norms.length), norms: f.norms }))); }
      if (mine !== token) return;
    }
    set(title);
    setBars(body);
    // Ready once the list is in and the panel has slid in.
    await settled;
    if (mine === token) dlg.dataset.ready = "true";
  }

  async function open(kind, from = null) {
    if (kind === "decide") { close(); onGo(STEP_IDS.length - 1); return; }
    const wasOpen = dlg.open;
    if (!wasOpen || !dlg.contains(from)) opener = from;
    current = kind;
    place();
    if (!wasOpen) dlg.show();
    for (const id of ["story", "turn"]) $(id).inert = true; // the focus never lands under the panel (WCAG 2.4.11)
    const settled = Promise.all(dlg.getAnimations().map((a) => a.finished.catch(() => null)));
    onMark(kind);
    if (kind.startsWith("law:")) onSelect(kind.slice(4));
    await draw(kind, settled);
    if (dlg.open && current === kind && (!wasOpen || !dlg.contains(document.activeElement))) $("panel-title").focus({ preventScroll: true });
  }

  function close() {
    if (!dlg.open) return;
    token += 1;
    dlg.close();
  }
  dlg.addEventListener("close", () => {
    for (const id of ["story", "turn"]) $(id).inert = false;
    current = null;
    const back = opener;
    opener = null;
    if (back && document.contains(back) && back.getClientRects().length) back.focus({ preventScroll: true });
    else $("story").focus({ preventScroll: true });
    onMark(null);
  });
  $("panel-close").addEventListener("click", close);
  dlg.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } });
  window.addEventListener("resize", () => { if (dlg.open) place(); });

  return {
    open, close,
    isOpen: () => dlg.open,
    /** Draws the open panel again, in the page's language. */
    redraw() { if (dlg.open && current) draw(current); }
  };
}

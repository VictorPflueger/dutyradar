// The documents describe 3.0.0, the Vici 2.0 rebuild, with what 2.3.0 added (DR-09, A5). Node.js only.
//   questions   DEMO_SCRIPT.md answers the six questions a first look at 2.1.0 raised and the two 2.3.0 adds
//               (is a cluster a list of cuts, which duty types the radar counts), in English and German, each
//               with a short answer that carries the figures js/story.js computes
//   readme      README.md names version 3.0.0, what it changes and what 2.3.0 added: the chain of terms, the duty types, the targets,
//               overlaps that are not cuts, the funnel, the rules, the criteria, the options' rulebook or
//               register and actors, the steps' new names
//   design      DESIGN.md describes 3.0.0: the five window sizes, the chain, the ladder's types, the criteria
//               and the options' panels; no law name on hover only
//   sources     DATA_SOURCES.md records each public source with its date: the calibration's, the targets', the
//               duty types' and the options' real-world parallels, with the reform bill's status
// Usage: node tests/docs.mjs
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { APP_ROOT } from "./lib/harness.mjs";
import { D, F, W, norm, checks } from "./lib/app.mjs";

const { check, finish } = checks();
const read = (f) => (existsSync(path.join(APP_ROOT, f)) ? readFileSync(path.join(APP_ROOT, f), "utf8") : "");
const n = (x, lang) => new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB").format(x);

// ---- DEMO_SCRIPT.md: the six questions --------------------------------------------------------------------------
const script = read("DEMO_SCRIPT.md");
const QUESTIONS = {
  en: [
    [/Is a cluster the same as a law\?/, [/cluster/i, /two laws|duties/i]],
    [/How were the 31 laws chosen\?/, [/by hand|chosen/i, /five topic areas/i]],
    [/Is a cluster a list of cuts\?/, [/\bno\b/i, /check/i, /approv/i, new RegExp(`\\b${F.counts.funnel.core.duties}\\b`)]],
    [/What is the difference between a duty and a reporting duty\?/, [/type/i, /third/i, /answer surveys/i]],
    [/Which duty types does the radar count\?/, [/\bsix\b/i, /documentation/i, /third/i, new RegExp(`\\b${F.counts.types.MELDEPFLICHT.verwaltung}\\b`), /on request/i]],
    [/Do the same businesses really file both reports\?/, [/assum|not shown/i, new RegExp(n(F.businesses, "en"))]],
    [/Where do the 10 minutes come from, and why 12 after merging\?/, [/Destatis|guide/i, /3 \+ 2 \+ 3 \+ 1 \+ 1/, /1 (item )?of 5|one item of five|4 of 5|4\/5/i]],
    [/Is this an AI estimate\?/, [/\bno\b/i, /federal (compliance-cost )?method|cost method/i]]
  ],
  de: [
    [/Ist ein Bündel dasselbe wie eine Vorschrift\?/, [/Bündel/, /zwei Vorschriften|Pflichten/]],
    [/Wie wurden die 31 Vorschriften ausgewählt\?/, [/von Hand|gewählt/i, /fünf Themen/i]],
    [/Ist ein Bündel eine Streichliste\?/, [/\bNein\b/, /Prüfung/, /Freigabe/, new RegExp(`\\b${F.counts.funnel.core.duties}\\b`)]],
    [/Was unterscheidet eine Pflicht von einer Berichtspflicht\?/, [/Pflichtart/, /Drittel/, /Auskunftspflicht/]],
    [/Welche Pflichtarten zählt das Radar\?/, [/\bSechs\b/, /Dokumentations/, /Drittel/, new RegExp(`\\b${F.counts.types.MELDEPFLICHT.verwaltung}\\b`), /auf Verlangen/]],
    [/Geben wirklich dieselben Unternehmen beide Meldungen ab\?/, [/angenommen|nicht belegt/i, new RegExp(n(F.businesses, "de").replace(".", "\\."))]],
    [/Woher kommen die 10 Minuten, und warum 12 nach dem Zusammenlegen\?/, [/Destatis|Leitfaden/i, /3 \+ 2 \+ 3 \+ 1 \+ 1/, /1 (Angabe )?von 5|eine von fünf|4 von 5|4\/5/i]],
    [/Ist das eine KI-Schätzung\?/, [/\bnein\b/i, /Methode|Leitfaden/i]]
  ]
};
for (const [lang, heading] of [["en", "## Questions a first look raises"], ["de", "## Fragen beim ersten Hinsehen"]]) {
  const part = script.split(heading)[1]?.split("\n## ")[0] || "";
  const off = [];
  for (const [q, facts] of QUESTIONS[lang]) {
    const m = part.match(new RegExp(`\\*\\*${q.source}\\*\\*([^\\n]*(?:\\n(?!\\*\\*)[^\\n]+)*)`));
    if (!m) { off.push(`no "${q.source.replace(/\\/g, "")}"`); continue; }
    const missing = facts.filter((re) => !re.test(m[1]));
    if (missing.length || norm(m[1]).split(" ").length > 80) off.push(`"${q.source.replace(/\\/g, "").slice(0, 40)}": ${missing.length ? `doesn't say ${missing.map((re) => re.source).join(", ")}` : "longer than 80 words"}`);
  }
  check(part && !off.length, `questions: DEMO_SCRIPT.md answers the eight questions a first look raises in ${lang === "en" ? "English" : "German"}, each in short${off.length ? `; ${off.join("; ")}` : ""}`);
}
const flat = (x) => String(x).replace(/\u00a0/g, " ");
check(flat(script).includes(flat(W.en.money(F.merge))) && flat(script).includes(flat(W.de.money(F.merge))), `questions: the script states the relief at stake as the page does (${flat(W.en.money(F.merge))}, ${flat(W.de.money(F.merge))})`);

// ---- README.md -----------------------------------------------------------------------------------------------
const readme = read("README.md");
const adds = [/Version 3\.0\.0/, /## What 3\.0\.0 changes/, /## What 2\.3\.0 adds/, /31 laws \(19 acts, 12 ordinances\) › 778 sections › 4,904 sentences › 745 duties › 6 duty types/, /six duty types/i, /Berichtspflicht/, /official targets/i, /Overlaps, 203 of 745, "to check, not to cut"/, /745 duties › 203 with overlapping items \(48 clusters\) › 100 share more than master data \(32 clusters\) › 2 priced \(1 cluster\) › cut only after approval/, /five rules/i, /five criteria/i, /rulebook or register/i, /Target · Reading · Matching · Pricing · Decision/, /statistics register/];
const missingReadme = adds.filter((re) => !re.test(readme));
check(!missingReadme.length && !/## What 2\.2\.0 adds/.test(readme), `readme: README.md names 3.0.0 and what it changes, and describes what 2.3.0 added in place of 2.2.0: the chain of terms, the six duty types, the official targets, overlaps that are not cuts, the funnel, the five rules, the five criteria, each option's rulebook or register, the steps' new names${missingReadme.length ? `; missing: ${missingReadme.map((re) => re.source).join(", ")}` : ""}`);

// ---- DESIGN.md -----------------------------------------------------------------------------------------------
const design = read("DESIGN.md");
check(!/show on hover|on hover only|shows? on hover/i.test(design) && /count/i.test(design) && /ladder/i.test(design) && /highlight/i.test(design) && /3\.0\.0/.test(design) && /1536 × 864, 1440 × 900/.test(design) && /chain of terms/i.test(design) && /six duty types/i.test(design) && /five criteria/i.test(design) && /Target · Reading · Matching · Pricing · Decision/.test(design), "design: DESIGN.md describes 2.3.0: five window sizes, the chain of terms, the six duty types, the five criteria and the steps' names; no law name on hover only");

// ---- DATA_SOURCES.md -----------------------------------------------------------------------------------------
const sources = read("DATA_SOURCES.md");
const c = D.calibration;
const facts = [
  c.production.url, c.trade.url, /OnDEA[\s\S]{0,200}not probed/i, /27 November 2026/,
  new RegExp(n(c.production.sites, "en")), new RegExp(n(c.trade.count, "en")), new RegExp(n(c.before.businesses, "en")),
  W.en.money(c.before.merge), W.en.money(F.merge)
];
const missingSources = facts.filter((f) => (typeof f === "string" ? !sources.includes(f) : !f.test(sources)));
check(!missingSources.length && /2\.3\.0/.test(sources), `sources: DATA_SOURCES.md records each public source of the calibration with its date, what changed (${W.en.money(c.before.merge)} → up to ${W.en.money(F.merge)}) and OnDEA as not probed${missingSources.length ? `; missing: ${missingSources.map(String).join(", ")}` : ""}`);
// 2.3.0: the targets, the duty types and the options' parallels, each with its date; the reform bill's status.
const S2 = await import("../js/story.js");
const more = [S2.SOURCES.agenda, S2.SOURCES.lights, /4 December 2025/, /nkrg\/__2\.html/, /2106586\.pdf/, /weniger-berichtspflichten/, /fortschrittsbericht/, /not passed/, /10 December 2026/, /7 December 2026/, /§ 13 \(1\) BStatG/, /§ 8 \(1\) StatRegG/, /§ 1 \(1\) VwDVG/, /15 as reporting, 31 as information/, /§ 8b HGB/];
const missingMore = more.filter((f) => (typeof f === "string" ? !sources.includes(f) : !f.test(sources)));
check(!missingMore.length, `sources: DATA_SOURCES.md records the targets, the duty types, the new law quotes and the options' real-world parallels with their dates, and that the reform bill was not passed on 7 December 2026${missingMore.length ? `; missing: ${missingMore.map(String).join(", ")}` : ""}`);
finish("DOCS OK");

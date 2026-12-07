// The record of the reviews in REVIEW.md (DR-08, 2.3.0). Node.js only.
//   cold read   for each question asked (k1 to k9; all by default) the record holds the question, the
//               expected answer and the answer given from screenshots alone, in English and in German; each
//               pair matches, and both carry the facts the screens state (counts from data/story.js and the
//               inventory, sections, bodies, the words for what is assumed or open). K5 is never read as a cut.
//   partner     "partner": the 2.2.0 partner review's verdict is ready, with its One Thing, cut list, fix list
//               and keep list
//   names       the record names no one
// Usage: node tests/review.mjs [k1 … k9 partner]
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { APP_ROOT } from "./lib/harness.mjs";
import { D, I, F, checks } from "./lib/app.mjs";

const { check, finish } = checks();
const file = path.join(APP_ROOT, "REVIEW.md");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const QUESTIONS = ["k1", "k2", "k3", "k4", "k5", "k6", "k7", "k8", "k9"];
const asked = args.filter((a) => a !== "partner");
const want = asked.length || !args.includes("partner") ? (asked.length ? asked : QUESTIONS) : [];
const unknown = asked.filter((a) => !QUESTIONS.includes(a));
check(!unknown.length, `known questions${unknown.length ? `; unknown: ${unknown.join(", ")}` : ""}`);
if (!existsSync(file)) { check(false, "REVIEW.md exists"); finish("COLD READ MATCHES"); }
const text = readFileSync(file, "utf8");
const n = (x, lang) => new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB").format(x);
const num = (x, lang) => new RegExp(`\\b${n(x, lang).replace(".", "\\.")}\\b`);

// What each answer must say, expected and given alike, as the screens state it (R1 to R3).
const T = F.counts.types;
const FACTS = {
  k1: { en: [/\bacts?\b/i, /ordinance/i, /Bundestag/, /Art\.? 80|empower/i, /section/i, /sentence/i, /dut(y|ies)/i, num(F.laws, "en")], de: [/Gesetz/, /Verordnung/, /Bundestag/, /Art\. 80|Ermächtigung/, /Paragraf/, /Satz|Sätze/, /Pflicht/, num(F.laws, "de")] },
  k2: { en: [/\bsix\b|\b6\b/i, /reporting/i, /information/i, /documentation/i, /request/i, /Auskunftspflicht|answer (a |the )?surveys?/i, num(T.MELDEPFLICHT.wirtschaft + T.MELDEPFLICHT.verwaltung, "en")], de: [/\bsechs\b|\b6\b/i, /Berichtspflicht/, /Informationspflicht/, /Dokumentationspflicht/, /Verlangen/, /Auskunftspflicht/, num(T.MELDEPFLICHT.wirtschaft + T.MELDEPFLICHT.verwaltung, "de")] },
  k3: { en: [num(F.reporting, "en"), num(F.target, "en"), /4 December 2025|modernisation agenda/i, /information/i, num(T.MELDEPFLICHT.verwaltung, "en")], de: [num(F.reporting, "de"), num(F.target, "de"), /4\. Dezember 2025|Modernisierungsagenda/i, /Auskunftspflichten/, num(T.MELDEPFLICHT.verwaltung, "de")] },
  k4: { en: [/same addressee/i, /0\.5/, /0\.3/, /two laws|two recipients/i], de: [/(demselben|dieselben|gleichen?) Adressat/, /0,5/, /0,3/, /zwei Vorschriften|zwei Empfänger/] },
  // K5 starts with a no ("No", "Not as such", "Nein", "Nicht pauschal"): an overlap is never read as a cut.
  k5: { en: [/^\W*(no|not)\b/i, /check/i, /approv/i, num(F.counts.funnel.core.duties, "en")], de: [/^\W*(nein|nicht)\b/i, /Prüf/, /Freigabe/, num(F.counts.funnel.core.duties, "de")] },
  k6: { en: [/chosen for (this|the) demo/i, /monthly/i, /two acts/i, num(F.waiting, "en")], de: [/für (diese|die) Demo gewählt/i, /monatlich/i, /zwei Gesetzen/, num(F.waiting, "de")] },
  k7: { en: [/HdlDlStatG/, /§\s*9/, /ministry/i, /Bundestag/, /statistical offices?/i], de: [/HdlDlStatG/, /§\s*9/, /Wirtschaft/, /Bundestag/, /statistischen? Ämter|Statistische[sn]? Bundesamt/] },
  k8: { en: [/statistics register/i, /Federal Statistical Office/i, /§\s*13 BStatG/, /tax/i], de: [/Statistikregister/, /Statistische[sn]? Bundesamt/, /§\s*13 BStatG/, /Finanz/] },
  // K9: keeping is a decision with a reason, which the screen states as "eine begründete Entscheidung".
  k9: { en: [/key points|reporting relief act/i, /burden of proof/i, /2028/, /decision|reason/i], de: [/Eckpunkte|Berichtsentlastungsgesetz/, /Beweislast/, /2028/, /Entscheidung|Begründung|begründe/] }
};
/** The question's section: its rows by language, with expected and given answers and the verdict. */
const section = (id) => {
  const m = text.match(new RegExp(`^### ${id}: (.+)$([\\s\\S]*?)(?=^### |^## |(?![\\s\\S]))`, "m"));
  if (!m) return null;
  const rows = [...m[2].matchAll(/^\| (English|German|Deutsch) \| (.+?) \| (.+?) \| (yes|no) \|$/gm)].map(([, lang, expected, given, match]) => ({ lang: lang === "English" ? "en" : "de", expected, given, match }));
  return { question: m[1], rows };
};
for (const id of want.filter((x) => QUESTIONS.includes(x))) {
  const s = section(id);
  if (!s) { check(false, `${id}: REVIEW.md holds the question`); continue; }
  const off = [];
  for (const lang of ["en", "de"]) {
    const r = s.rows.find((x) => x.lang === lang);
    if (!r) { off.push(`no ${lang} row`); continue; }
    if (r.match !== "yes") off.push(`${lang}: no match`);
    const missing = FACTS[id][lang].filter((re) => !re.test(r.given) || !re.test(r.expected));
    if (missing.length) off.push(`${lang}: the answers don't state ${missing.map((re) => re.source).join(", ")}`);
  }
  check(!off.length, `${id}: "${s.question}" answered from the screens as expected, in English and German${off.length ? `; ${off.join("; ")}` : ""}`);
}
// The names the record must not hold are kept as SHA-256 hashes of the lower-case word, so this file names
// no one either. The last hash is a made-up word, planted below to prove the check catches a name.
const NAMES = new Set([
  "99bde068af2d49ed7fc8b8fa79abe13a6059e0db320bb73459fd96624bb4b33f", "cc8b16c658c641b07b57fde347e3809852b2d11198a95d7ee28c3dc75ee2c78e",
  "562f1a5e120b7136ea45002ef474983dc44977b676c3631590f1185c297aa7dd", "5a1fb158140f45023cb0b6bc651cd6af1e1a7b6f6b60fe8651739b713a6be89c",
  "ecddf9a511a725f5f825c3862aecdaf89ae4da175ff834fe0a7e2ac8fe01efa0", "006a0769fd309a0df754ccd7b4e48e5b658406aec03b6db72fdf487a6d016e8c"
]);
const namesIn = (s) => [...new Set(s.normalize("NFC").match(/\p{L}[\p{L}\p{M}]*/gu) || [])].filter((w) => NAMES.has(createHash("sha256").update(w.toLowerCase()).digest("hex")));
const handles = (s) => s.match(/@[\w.-]+\.\w+/g) || [];
check(namesIn("Read by Zyxwvut, then by the team.").length === 1 && !namesIn("Read by the agent, then by the team.").length && handles("mail a@b.de").length === 1, "names: control: a planted name and a planted address are caught, an ordinary sentence passes");
const anyone = [...namesIn(text), ...handles(text)];
check(!anyone.length, `names: REVIEW.md names no one${anyone.length ? `; found ${anyone.length} name(s) or address(es)` : ""}`);
if (want.length) finish(`COLD READ MATCHES (${want.join(", ")})`);
if (args.includes("partner")) {
  const p = (text.match(/^## Partner review$([\s\S]*?)(?=^## |(?![\s\S]))/m) || [])[1] || "";
  const parts = { verdict: /^Verdict: ready\b/m.test(p), one: /^One Thing: \S/m.test(p), cut: /^### Cut list$/m.test(p), fix: /^### Fix list$/m.test(p), keep: /^### Keep list$/m.test(p) };
  check(Object.values(parts).every(Boolean), `partner: the verdict is ready, with its One Thing, cut list, fix list and keep list${Object.values(parts).every(Boolean) ? "" : `; missing: ${Object.entries(parts).filter(([, v]) => !v).map(([k]) => k).join(", ")}`}`);
  finish("PARTNER REVIEW READY");
}

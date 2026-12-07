// Every law quote on the comparison (DR-05), at the criteria and the options (A3, A4), and every sentence
// of the priced duties, verbatim in release 1.0.0's snapshot of the law (data/corpus/ at commit 7377619,
// retrieved 19 November 2026): the text of its section, character for character. Node.js only.
//   quotes    each quote of data/story.js, the comparison's and the others (the trade surveys' purpose,
//             § 1 HdlDlStatG; the statistics register, § 13 BStatG, § 8 StatRegG, § 1 VwDVG), occurs in
//             its section's text in 1.0.0's corpus
//   sections  each quote's section, short title and link are the corpus's for that section
//   members   the two priced duties' sentences occur in their sections
//   page      the panels' words (js/explain.js) quote nothing of their own: every German line the
//             comparison, the criteria and the options show as law is one of these quotes, each with an
//             English line on English screens
// It needs a checkout of 1.0.0 (DR_LEGACY or ../dutyradar-1.0.0); without one it says so and passes,
// unless --require-legacy is given.
// Usage: node tests/quotes.mjs [--require-legacy]
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { APP_ROOT } from "./lib/harness.mjs";
import { D, X, F, checks } from "./lib/app.mjs";

const { check, finish } = checks();
const legacy = [process.env.DR_LEGACY, path.resolve(APP_ROOT, "..", "dutyradar-1.0.0")].filter(Boolean).find((d) => existsSync(path.join(d, "data", "corpus")));
if (!legacy) {
  const required = process.argv.includes("--require-legacy");
  console.log(`${required ? "FAIL" : "SKIP"}  no checkout of 1.0.0 with data/corpus/ in DR_LEGACY or at ../dutyradar-1.0.0: the quotes were not checked`);
  process.exit(required ? 1 : 0);
}
const corpus = (law) => JSON.parse(readFileSync(path.join(legacy, "data", "corpus", `${law}.json`), "utf8"));
const paragraph = (id) => corpus(id.slice(0, id.lastIndexOf("-p"))).paragraphs.find((p) => p.id === id);

// The comparison holds quotes for both laws: who must report, what is asked, how often, to whom, the duty.
const compared = Object.entries(D.compare || {}).flatMap(([law, c]) => [...c.who, ...c.what, ...c.when, ...c.whom, c.duty].map((q) => ({ law, ...q })));
// The other quotes: what the trade surveys serve (a criterion and keeping both) and the statistics register.
const others = [D.quotes?.purpose, ...(D.quotes?.register || [])].filter(Boolean).map((q) => ({ law: q.paragraph.slice(0, q.paragraph.lastIndexOf("-p")), ...q }));
const quotes = [...compared, ...others];
check(others.length === 4 && others.map((q) => `${q.section} ${q.abbr}`).join(", ") === "§ 1 HdlDlStatG, § 13 BStatG, § 8 StatRegG, § 1 VwDVG", `quotes: besides the comparison, the trade surveys' purpose and the statistics register are quoted (${others.map((q) => `${q.section} ${q.abbr}`).join(", ")})`);
check(compared.length >= 10 && Object.keys(D.compare).sort().join() === D.cluster.members.map((m) => m.norm).sort().join(), `quotes: the comparison quotes both laws of the priced cluster (${compared.length} quotes)`);
check(paragraph("hdldlstatg-p3")?.text.includes("Erhebungseinheiten") && !paragraph("hdldlstatg-p3").text.includes("(1) Erhebungseinheiten sind natürliche Personen"), "control: a quote that isn't in its section would be caught");
const missing = quotes.filter((q) => { const p = paragraph(q.paragraph); return !p || !p.text.includes(q.text); });
check(!missing.length, `quotes: every quote occurs verbatim in 1.0.0's corpus text of its section${missing.length ? `; not: ${missing.map((q) => q.id).join(", ")}` : ""}`);
const misplaced = quotes.filter((q) => { const p = paragraph(q.paragraph); const law = corpus(q.law); return !p || p.enbez !== q.section || law.abbr !== q.abbr || p.html_url !== q.url; });
check(!misplaced.length, `sections: each quote names its section, short title and link as the corpus does${misplaced.length ? `; off: ${misplaced.map((q) => q.id).join(", ")}` : ""}`);
check(new Set(quotes.map((q) => q.id)).size === quotes.length && quotes.every((q) => /^[abr]-[a-z]+$/.test(q.id)) && others.slice(1).every((q) => q.id.startsWith("r-")), "quotes: every quote has an id of its own, A for the first law, B for the second, R for the register");
const members = D.cluster.members.filter((m) => { const pid = `${m.norm}-p${m.section.replace(/^§\s*/, "")}`; const p = paragraph(pid); return !p || !p.text.includes(m.sentence) || p.html_url !== m.url; });
check(!members.length, `members: both priced duties' sentences occur in their sections (${D.cluster.members.map((m) => `${m.section} ${m.abbr}`).join(", ")})`);
// The comparison's words quote only these: every German law line they carry is one of the quotes.
if (X) {
  for (const lang of ["en", "de"]) {
    const cmp = X.explain(F, lang).compare;
    const shown = cmp.rows.flatMap((r) => r.cells.flatMap((cell) => cell.quotes || []));
    const foreign = shown.filter((q) => !quotes.some((x) => x.id === q.id && x.text === q.text));
    const lines = cmp.rows.flatMap((r) => r.cells.flatMap((cell) => (cell.quotes || []).map((q) => q.en)));
    check(shown.length >= 8 && !foreign.length && (lang === "de" || lines.every((l) => l && l.length > 12)), `page: the ${lang === "en" ? "English" : "German"} comparison shows ${shown.length} quotes, all from the corpus${lang === "en" ? ", each with an English line" : ""}${foreign.length ? `; foreign: ${foreign.map((q) => q.id).join(", ")}` : ""}`);
    // The criteria and the three options quote the purpose and the register, from the same snapshot.
    const x = X.explain(F, lang);
    const more = [...cmp.criteria(null).map((k) => k.quote), ...["merge", "register_retrieval", "keep"].flatMap((t) => x.info(t).quotes || [])].filter(Boolean);
    const strange = more.filter((q) => !quotes.some((y) => y.id === q.id && y.text === q.text) || (lang === "en" && !(q.en && q.en.length > 12)));
    check(more.length === 5 && more.some((q) => q.id === "a-purpose") && ["r-register", "r-take", "r-monthly"].every((id) => more.some((q) => q.id === id)) && !strange.length, `page: the ${lang === "en" ? "English" : "German"} criteria and options quote § 1 HdlDlStatG and the register's three sections, all from the corpus${lang === "en" ? ", each with an English line" : ""}${strange.length ? `; off: ${strange.map((q) => q.id).join(", ")}` : ""}`);
  }
} else check(false, "page: js/explain.js words the comparison");
finish("QUOTES VERBATIM");

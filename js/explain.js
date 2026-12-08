// The words of what opens beside the story, in English and German: the ladder of terms with the six duty
// types (DR-01, A2), the lists behind every count with the cluster rules (DR-03, A3), the comparison and the
// criteria a cut must meet (DR-05, A3), and each option with its derivation (DR-06, A4). Every figure comes
// from data/story.js, where 1.0.0's engines put it, or is counted from data/inventory.js (F.counts). Pure:
// no DOM, so the Node tests check these words as the page shows them; the guides take their terms from here.

import { count, millions, euros, minutes, longDate, legal } from "./format.js";
import { lawName, plain, typeName, TYPE_ORDER, addresseeName, dueName, recipientName, itemName, nameOf, words } from "./story.js";

const DE = (lang) => lang === "de";
/** A number with up to `d` decimals, in the page's language. */
const num = (x, lang, d = 0) => new Intl.NumberFormat(DE(lang) ? "de-DE" : "en-GB", { maximumFractionDigits: d }).format(x);

/** What a business does under each duty type and the law's words that flag it (R1; 1.0.0's patterns). */
const TYPE_INFO = {
  MELDEPFLICHT: { does: ["sends information to an authority of its own accord, regularly or on a set occasion", "übermittelt von sich aus Angaben an eine Behörde, regelmäßig oder bei festem Anlass"], words: ["melden", "anzeigen", "mitteilen", "übermitteln", "berichten", "anmelden", "Meldepflicht", "Anzeigepflicht"], also: ["in statistics acts", "in Statistikgesetzen"], alsoWords: ["Auskunftspflicht"], target: "−⅓" },
  INFORMATIONSPFLICHT: { does: ["gives information on request in a single case, or informs third parties", "erteilt Auskunft auf Verlangen im Einzelfall oder informiert Dritte"], words: ["Auskünfte erteilen", "informieren", "unterrichten", "veröffentlichen", "bekanntgeben"], target: "" },
  NACHWEISPFLICHT: { does: ["proves that a condition is met", "belegt, dass eine Voraussetzung erfüllt ist"], words: ["nachweisen", "vorlegen", "Bescheinigung", "beifügen"], target: "" },
  DOKUMENTATIONSPFLICHT: { does: ["records and keeps records without sending them", "zeichnet auf und bewahrt auf, ohne zu übermitteln"], words: ["dokumentieren", "aufzeichnen", "aufbewahren", "Verzeichnis führen"], target: "−½" },
  KONTROLLPFLICHT: { does: ["checks or monitors", "prüft oder überwacht"], words: ["prüfen", "kontrollieren", "überwachen"], target: "" },
  EVALUIERUNGSPFLICHT: { does: ["assesses effects", "bewertet Wirkungen"], words: ["evaluieren", "dem Bundestag berichten"], target: "" }
};
/** Where the real-world sources of the options sit (R3), each read on 7 December 2026 (DATA_SOURCES.md). */
const LINKS = {
  bill: "https://dserver.bundestag.de/btd/21/065/2106586.pdf",
  relief: "https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/weniger-berichtspflichten-2463368",
  progress: "https://www.bundesregierung.de/resource/blob/2196306/2445318/98baa702bc15bb8c0bc8894856da1bdc/2026-06-26-fortschrittsbericht-modernisierung-data.pdf?download=1"
};

/** Every sentence of the panels in one language. */
export function explain(F, lang) {
  const de = DE(lang);
  const L = de ? 1 : 0;
  const D = F.D;
  const K = F.counts;
  const n = (x) => count(x, lang);
  const m = (x) => millions(x, lang);
  const eur = (x) => euros(x, lang, 2);
  const c = D.cluster;
  const [A, B] = c.members;
  const law = (id) => plain(lawName(id, lang));
  const byType = D.totals.byType;
  const ev = words(F, lang).evidence;
  const Q = D.quotes;

  // ---- the cluster rules (R2, the head of 1.0.0's js/engine/cluster.js), for the ladder and the list ---------
  const core = K ? K.core.map((i) => itemName(i, lang)) : [];
  const rules = de
    ? ["Verglichen werden nur bestätigte Pflichten mit demselben Adressaten und derselben Grundgesamtheit aus verschiedenen Paragrafen.",
      "Überschneidung = gemeinsame Angaben ÷ alle Angaben beider Pflichten.",
      `Zwei Pflichten hängen zusammen bei einer Überschneidung ab 0,5, oder ab 0,3, wenn sie eine Kernangabe teilen${core.length ? ` (${core.join(", ")})` : ""}.`,
      "Ein Bündel nimmt nur Pflichten auf, die mit allen Mitgliedern zusammenhängen, und braucht Pflichten aus zwei Vorschriften oder an zwei Empfänger.",
      "Sicherheit = Überschneidung des Bündels × Sicherheit der unsichersten Lesung."]
    : ["Only confirmed duties with the same addressee and the same population, from different sections, are compared.",
      "Overlap = items both ask for ÷ all items of the two duties.",
      `Two duties link at an overlap of 0.5 or more, or 0.3 if they share a core item${core.length ? ` (${core.join(", ").toLowerCase()})` : ""}.`,
      "A cluster takes only duties linked to all its members, and needs duties from two laws or to two recipients.",
      "Confidence = the cluster's overlap × the confidence of its least certain reading."];

  // ---- the ladder: one rung per term, from law to decision ----------------------------------------------
  const rung = (id, value, term, def, open, steps, extra = {}) => ({ id, value, count: n(value), term, def, open, steps, ...extra });
  const dfn = (term, word, text) => ({ term, word, text });
  const types = TYPE_ORDER.map((t) => ({
    type: t, name: typeName(t, lang), total: byType[t], does: TYPE_INFO[t].does[L], words: TYPE_INFO[t].words,
    also: TYPE_INFO[t].also?.[L] || null, alsoWords: TYPE_INFO[t].alsoWords || [], target: TYPE_INFO[t].target,
    by: K ? K.types[t] : null, dfn: t === "MELDEPFLICHT" ? "reporting" : null
  }));
  const ak = K?.auskunft;
  const ladder = [
    rung("laws", F.laws, de ? "Vorschriften" : "laws", de ? `${n(F.acts)} Gesetze und ${n(F.ordinances)} Verordnungen, für diese Demo von Hand gewählt aus fünf Themen mit vielen Meldungen der Wirtschaft.` : `${n(F.acts)} acts and ${n(F.ordinances)} ordinances, chosen by hand for this demo from five topic areas full of business reporting.`, "laws", [0],
      { dfn: "law", notes: [dfn(null, de ? "Gesetz" : "Act", de ? "vom Bundestag unter Mitwirkung des Bundesrats beschlossen." : "passed by the Bundestag, with the Bundesrat taking part."),
        dfn(null, de ? "Verordnung" : "Ordinance", de ? "von der Bundesregierung oder einem Ministerium erlassen, nur aufgrund einer Ermächtigung in einem Gesetz (Art. 80 GG). Sie konkretisiert das Gesetz und kann dieselbe Pflicht präzisieren, ohne sie zu verdoppeln." : "issued by the federal government or a ministry, only where an act authorises it (Art. 80 Basic Law). It details the act and may spell out the same duty without doubling it.")] }),
    rung("sections", F.paragraphs, de ? "Paragrafen" : "sections", de ? "Die nummerierten Einheiten einer Vorschrift (§), gegliedert in Absätze (1), (2) … aus Sätzen." : "The numbered units of a law (§), divided into subsections (1), (2) … of sentences.", "laws", [0], { dfn: "section" }),
    rung("sentences", F.sentences, de ? "Sätze" : "sentences", de ? "Die kleinste Einheit, die der Agent liest; er liest jeden Satz." : "The smallest unit the agent reads; it reads every one.", "laws", [0, 1], { dfn: "sentence" }),
    rung("flagged", F.candidates, de ? "markierte Sätze" : "sentences flagged", de ? "Ein Muster findet im selben Satz ein Pflichtwort und ein Signal wie „muss“ oder „verpflichtet“." : "A pattern finds a duty word and a marker such as “muss” or “verpflichtet” in the same sentence.", "flagged", [1]),
    rung("duties", F.duties, de ? "Pflichten" : "duties", de ? `Ein Satz, der jemandem ein Tun auferlegt. Der Agent bestätigt ${n(F.duties)} der markierten Sätze als Pflicht; ein Paragraf kann mehrere enthalten.` : `A sentence that makes someone do something. The agent confirms ${n(F.duties)} of the flagged sentences as duties; one section may hold several.`, "duties", [1],
      { dfn: "duty", sub: [{ value: F.rejected, text: de ? `${n(F.rejected)} verworfen` : `${n(F.rejected)} discarded`, open: "discarded" }] }),
    rung("types", F.types, de ? "Pflichtarten" : "duty types", de ? "Sechs Arten, angelehnt an PflichtenLichten. Das Ziel kürzt Berichtspflichten um ein Drittel, Dokumentationspflichten um die Hälfte." : "Six types, after PflichtenLichten. The target cuts reporting duties by a third, documentation duties by half.", "duties", [1],
      { dfn: "type", sub: TYPE_ORDER.map((t) => ({ value: byType[t], text: `${n(byType[t])} ${typeName(t, lang, byType[t] !== 1)}`, open: `duties:${t}` })), table: types,
        notes: [
          ...(ak ? [dfn(null, null, de
            ? `Bekannte Unschärfe: Von den ${n(ak.total)} Pflichten, deren Satz „Auskunftspflicht“ oder „auskunftspflichtig“ enthält, führt der nachgespielte Lauf ${n(ak.byType.MELDEPFLICHT || 0)} als Berichts-, ${n(ak.byType.INFORMATIONSPFLICHT || 0)} als Informations-, je ${n(ak.byType.NACHWEISPFLICHT || 0)} als Nachweis- und als Dokumentationspflicht.`
            : `A known blur: of the ${n(ak.total)} duties whose sentence says „Auskunftspflicht“ or „auskunftspflichtig“, the replayed run files ${n(ak.byType.MELDEPFLICHT || 0)} as reporting, ${n(ak.byType.INFORMATIONSPFLICHT || 0)} as information and ${n(ak.byType.NACHWEISPFLICHT || 0)} each as proof and documentation duties.`)] : []),
          dfn(null, null, de
            ? "§ 2 Abs. 2 NKRG und der Leitfaden zum Erfüllungsaufwand nennen Informationspflicht jede Pflicht, Daten für Behörden oder Dritte zu beschaffen, verfügbar zu halten oder zu übermitteln; das Radar nutzt das Wort enger."
            : "§ 2 (2) NKRG and the compliance-cost guide call every duty to obtain, keep or send data for authorities or third parties an information duty; the radar uses the word more narrowly.")] }),
    rung("clusters", F.clusters, de ? "Bündel" : "clusters", de ? "Pflichten, die laut Agent dieselben Adressaten nach sich überschneidenden Angaben fragen, aus zwei Vorschriften oder an zwei Empfänger; verglichen nur bei demselben Adressaten und derselben Grundgesamtheit, gleich welcher Art." : "Duties the agent found asking the same addressees for overlapping items, from two laws or to two recipients; it compares only the same addressee and the same population, of any type.", "clusters", [2],
      { dfn: "cluster", rules, notes: [dfn("item", de ? "Angabe" : "Item", de ? "ein Stück Daten, nach dem eine Pflicht fragt, etwa der Umsatz." : "one piece of data a duty asks for, such as turnover."),
        dfn("overlap", de ? "Überschneidung" : "Overlap", de ? "die Angaben, die zwei Pflichten beide abfragen, als Anteil an allen ihren Angaben. Sie löst eine Prüfung aus; gestrichen ist damit nichts." : "the items two duties both ask for, as a share of all their items. It prompts a check; it cuts nothing.")],
        sub: [{ value: F.clustered, text: de ? `${n(F.clustered)} Pflichten stehen darin` : `${n(F.clustered)} duties sit in them`, open: "clusters:duties" }] }),
    rung("priced", F.priced, de ? "Bündel bepreist" : "cluster priced", de ? `Für diese Demo gewählt: das einzige Bündel mit nur monatlichen Pflichten aus zwei Gesetzen, ${law(A.norm)} ${A.section} und ${law(B.norm)} ${B.section}.` : `Chosen for this demo: the only cluster of monthly duties from two acts, ${law(A.norm).toLowerCase()} ${A.section} and ${law(B.norm).toLowerCase()} ${B.section}.`, "compare", [2, 3],
      { notes: [dfn("pricing", de ? "Bepreisung" : "Pricing", de ? "die Entlastung in Euro pro Jahr nach dem Leitfaden des Bundes zum Erfüllungsaufwand berechnen." : "working out the relief in euros a year with the federal guide to compliance cost.")] }),
    rung("options", F.options, de ? "Optionen" : "options", de ? "Zusammenlegen, Registerabruf oder begründet behalten, jede bepreist." : "Merge, look the data up in the register, or keep both with a reason; each priced.", "options", [3]),
    rung("decision", 1, de ? "Entscheidung" : "decision", de ? "Ein Mensch gibt frei oder behält beide begründet; nichts wird versendet." : "A person approves an option or keeps both with a reason; nothing is sent.", "decide", [4])
  ];
  const typeHeads = de ? ["Pflichtart", "Was der Betrieb tut", "Wörter im Gesetzestext", "Unternehmen", "Verwaltung", "Ziel"] : ["Duty type", "What a business does", "Words in the law", "Businesses", "Administration", "Target"];

  // ---- the lists -------------------------------------------------------------------------------------------
  const lists = {
    note: de
      ? "Konsolidierte Fassung, nicht amtlich. Die Lesarten des Agenten stammen in diesem nachgespielten Lauf aus festen Regeln, und manche sind falsch, etwa eine Pflicht einer Behörde als Pflicht der Wirtschaft gelesen. Prüfen Sie jede selbst."
      : "Consolidated text, not the official version. In this replay the agent's readings come from fixed rules, and some are wrong: a duty of an authority read as one of businesses, for one. Check each with your own eyes.",
    filters: { all: de ? "Alle" : "All", type: de ? "Art" : "Type", who: de ? "Wer" : "Who", law: de ? "Vorschrift" : "Law", allLaws: de ? "Alle Vorschriften" : "All laws", kept: de ? "als Pflicht behalten" : "kept as duties", gone: de ? "verworfen" : "discarded", status: de ? "Ergebnis" : "Result", shared: de ? "Gemeinsam" : "Shared", core: de ? "mehr als Stammdaten" : "more than master data", master: de ? "nur Stammdaten" : "master data only" },
    agent: (d) => (de ? `${typeName(d.type, lang)} der ${d.addressee === "verwaltung" ? "Verwaltung" : "Wirtschaft"}, ${dueName(d, lang)}` : `${typeName(d.type, lang)} of ${addresseeName(d.addressee, lang)}, ${dueName(d, lang)}`),
    discardedReading: de ? "Eine Befugnis oder ein Verweis, keine eigene Pflicht." : "A power or a cross-reference, not a duty of its own.",
    asks: de ? "Fragt nach" : "Asks for",
    population: (p, units, capped) => `${de ? "Betroffen" : "Who carries it"}: ${(de ? p.de : p.en).replace(/^./, (ch) => (de ? ch : ch.toLowerCase()))}, ${capped ? (de ? `höchstens ${n(units)} nach amtlichen Zählungen` : `at most ${n(units)} by public counts`) : `${n(units)}, ${de ? "vom nachgespielten Lauf angenommen" : "as the replayed run assumed"}`}`,
    inCluster: (size, laws, priced) => (de
      ? `Im Bündel mit ${n(size)} Pflichten aus ${laws}${priced ? ", dem bepreisten" : ", in diesem Lauf nicht bepreist"}`
      : `In a cluster of ${n(size)} duties from ${laws}${priced ? ", the one priced" : ", not priced in this run"}`),
    noCluster: de ? "In keinem Bündel" : "In no cluster",
    law,
    and: (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${de ? "und" : "and"} ${xs.at(-1)}`),
    cluster: (x, size) => (de ? `${n(size)} Pflichten · gemeinsam: ${x} · Sicherheit` : `${n(size)} duties · shared: ${x} · confidence`),
    priced: de ? "bepreist" : "priced",
    notPriced: de ? "in diesem Lauf nicht bepreist" : "not priced in this run",
    confidence: de ? "Sicherheit, von 0 bis 1: der Anteil der Angaben, den alle Pflichten eines Bündels fragen, mal die Sicherheit des Agenten bei der unsichersten." : "Confidence, from 0 to 1: the share of items all of a cluster's duties ask for, times how sure the agent was of the least certain one.",
    rules, rulesTitle: de ? "So entsteht ein Bündel" : "How a cluster forms",
    // A3: what a cluster is not, and what the 16 that share only master data are rather good for (R2).
    check: de ? "Ein Bündel ist keine Streichliste: Eine Überschneidung löst eine Prüfung aus, gestrichen wird erst nach einer Freigabe." : "A cluster is not a list of cuts: an overlap prompts a check, and a duty goes only after an approval.",
    onceOnly: K ? (de ? `${n(K.funnel.master.clusters)} Bündel mit ${n(K.funnel.master.duties)} Pflichten teilen nur Stammdaten: eher Kandidaten für Once-Only, also einmal erfassen und mehrfach nutzen, als für eine Streichung.` : `${n(K.funnel.master.clusters)} clusters with ${n(K.funnel.master.duties)} duties share only master data: candidates for once-only, recording once and using it many times, more than for a cut.`) : "",
    lawItem: (l) => (de
      ? `${l.kind === "act" ? "Gesetz" : "Verordnung"} · ${n(l.paragraphs)} Paragrafen · ${n(l.sentences)} Sätze · ${n(l.flagged)} markiert · ${n(l.duties)} Pflichten`
      : `${l.kind === "act" ? "Act" : "Ordinance"} · ${n(l.paragraphs)} sections · ${n(l.sentences)} sentences · ${n(l.flagged)} flagged · ${n(l.duties)} duties`),
    type: (t, many) => typeName(t, lang, many),
    who: (a) => addresseeName(a, lang),
    due: (d) => dueName(d, lang),
    to: (r) => recipientName(r, lang),
    item: (id) => itemName(id, lang),
    loading: de ? "Die Liste lädt…" : "Loading the list…",
    cut: (d) => (d === "keep" ? (de ? "Beide behalten: Keine dieser Pflichten ist gestrichen." : "Both kept: none of these duties is cut.") : d ? (de ? "Ihre Freigabe streicht 1 davon: eine der beiden Monatsmeldungen des bepreisten Bündels (A und B), wie das Dossier festhält." : "Your approval cuts 1 of these: one of the two monthly reports of the priced cluster (A and B), as the dossier records.") : (de ? "Gestrichen ist noch keine: Erst eine Freigabe streicht eine. Das Ziel sind 107 der 320." : "None of these is cut yet: only an approval cuts one. The target is 107 of the 320.")),
    failed: de ? "Die Liste ließ sich nicht laden. Laden Sie die Seite neu." : "The list didn't load. Reload the page.",
    more: (x) => (de ? `${n(x)} weitere anzeigen` : `Show ${n(x)} more`)
  };

  // ---- the titles of what opens ---------------------------------------------------------------------------------
  const pricedName = nameOf(c.id, lang);
  const title = {
    ladder: [de ? "Von der Vorschrift zur Entlastung: was jede Zahl zählt" : "From law to relief: what each number counts", de ? "Jede Zahl zählt einen Teil der Zahl darüber. Drücken Sie eine Zahl, um aufzulisten, was sie zählt." : "Each number counts part of the one above it. Press a number to list what it counts."],
    laws: [de ? `${n(F.laws)} Vorschriften: ${n(F.acts)} Gesetze und ${n(F.ordinances)} Verordnungen` : `${n(F.laws)} laws: ${n(F.acts)} acts and ${n(F.ordinances)} ordinances`, de ? `Stand ${longDate(F.retrieved, lang)}, von gesetze-im-internet.de: konsolidierte Fassungen, nicht amtlich.` : `As of ${longDate(F.retrieved, lang)}, from gesetze-im-internet.de: consolidated texts, not the official version.`],
    law: (l, clustered) => [de ? `${law(l.id)}: ${n(l.duties)} Pflichten, ${n(clustered)} in Bündeln` : `${law(l.id)}: ${n(l.duties)} duties, ${n(clustered)} in clusters`, [{ q: l.title, text: `„${l.title}“` }, ` (${l.abbr})`]],
    duties: [de ? `${n(F.duties)} Pflichten in ${n(F.laws)} Vorschriften` : `${n(F.duties)} duties in ${n(F.laws)} laws`, de ? "Jede mit ihrem Satz; markiert ist, was der Agent fand. Filtern Sie nach Pflichtart, Adressat oder Vorschrift." : "Each with its sentence; the marked phrase is what the agent found. Filter by duty type, addressee or law."],
    flagged: [de ? `${n(F.candidates)} markierte Sätze: ${n(F.duties)} als Pflicht behalten, ${n(F.rejected)} verworfen` : `${n(F.candidates)} sentences flagged: ${n(F.duties)} kept as duties, ${n(F.rejected)} discarded`, de ? "Ein Muster markierte sie; der Agent las jeden und entschied." : "A pattern flagged them; the agent read each one and decided."],
    discarded: [de ? `${n(F.rejected)} verworfene Sätze` : `${n(F.rejected)} sentences discarded`, de ? "Markiert, aber laut Agent keine eigene Pflicht." : "Flagged, but in the agent's reading not a duty of its own."],
    clusters: [de ? `${n(F.clusters)} Bündel mit ${n(F.clustered)} Pflichten` : `${n(F.clusters)} clusters holding ${n(F.clustered)} duties`, de ? "Das bepreiste zuerst, dann nach Größe. Jedes zeigt seine Pflichten mit allen Angaben; die gemeinsamen sind hervorgehoben." : "The priced one first, then by size. Each shows its duties with all their items; the shared ones are marked."],
    options: [de ? `${n(F.options)} Optionen für ${pricedName}` : `${n(F.options)} options for ${pricedName}`, de ? "Jede nach der Methode des Bundes bepreist; ein Mensch entscheidet." : "Each priced by the federal method; a person decides."],
    compare: [de ? "Vergleich und Prüfung vor einer Streichung" : "Compare and check before a cut", de ? `${law(A.norm)} ${A.section} und ${law(B.norm)} ${B.section}: erst die Prüfkriterien, dann der Gesetzestext` : `${law(A.norm)} ${A.section} and ${law(B.norm)} ${B.section}: the criteria first, then the law's text`],
    // Both reliefs rest on the businesses public counts allow at most, so both read "up to"; keeping both brings €0.
    derive: (type) => (type === "keep"
      ? [de ? `Woher kommen ${euros(0, lang)}?` : `Where does ${euros(0, lang)} come from?`, de ? "Beide behalten: keine Entlastung, keine Umsetzungskosten, aber eine Begründung" : "Keep both: no relief, no cost to implement, but a reason"]
      : [de ? `Woher kommen bis zu ${m(-F.option[type].net)}?` : `Where does up to ${m(-F.option[type].net)} come from?`, de ? `Entlastung im Jahr durch ${type === "merge" ? "das Zusammenlegen beider Meldungen" : "den Registerabruf"}, nach der Methode des Bundes zum Erfüllungsaufwand (${D.guide.publisher}, ${D.guide.edition.replace(/^.*?,\s*/, "")})` : `Relief a year from ${type === "merge" ? "merging the two reports" : "the register lookup"}, by the federal compliance-cost method (${D.guide.publisher}, guide of ${D.guide.edition.replace(/^.*?,\s*/, "").replace("Februar", "February")})`])
  };
  const option = {
    merge: de ? "Beide Meldungen zusammenlegen: Die Angaben der Produktionsmeldung gehen mit der Handelsmeldung." : "Merge the two reports: the production report's items travel with the trade report.",
    register_retrieval: de ? "Die Daten der Handelsmeldung aus dem Statistikregister abrufen; das Register ist simuliert." : "Take the trade report's data from the statistics register; the register is simulated.",
    keep: de ? "Beide Meldungen behalten, mit Begründung." : "Keep both reports, with a reason."
  };

  // ---- the law quotes (cut from 1.0.0's corpus by tools/build-story.mjs) -------------------------------------------
  const EN_LINES = {
    "a-units": "The survey units are legal units that produce for the market.",
    "a-scope": "The surveys cover units in these sectors; for the monthly surveys first trade and motor-vehicle repair, then transport, hospitality, information and further services, each above a size threshold (cut here).",
    "a-sample": "The surveys ask at most 45 per cent of the units § 3 (2) no. 1 names.",
    "a-items": "The monthly survey asks for turnover and the persons employed, each also by Land, and the unit's activity with its sector code.",
    "a-aux": "Auxiliary items: the unit's name and address, the first of a list (cut here).",
    "a-monthly": "The surveys run monthly, for the calendar month.",
    "a-whom": "For wholesale trade (sector 46) the Federal Statistical Office collects the data itself.",
    "a-duty": "Businesses must answer these surveys: the owners or heads of the units.",
    "a-purpose": "The surveys serve to show the structure and development of trade and services and their weight in the economy, and to deliver the reports EU law demands.",
    "b-scope": "Federal statistics are kept on production: mining and quarrying, manufacturing, energy and water supply, sewage and waste, and construction.",
    "b-sites": "The surveys ask the producing sites of at most 68,000 mining and manufacturing businesses, and the producing sites of businesses in other sectors, without construction, energy, water and waste sites.",
    "b-items": "Sites with 50 or more persons report monthly: persons employed, hours worked, wages and salaries, turnover, orders received and on hand, all production, and repair and processing work (cut here).",
    "b-aux": "Auxiliary items: the name and address of the business and the site, the first of a list (cut here).",
    "b-duty": "Businesses must answer these surveys: the owner or head of the sites and businesses of §§ 2 to 6a.",
    "r-register": "The Federal Statistical Office keeps a business register for statistical purposes, the statistics register (cut here).",
    "r-take": "Where a federal law orders economic statistics with items that match the register's, the statistical offices may take them from the register and to that extent not survey them.",
    "r-monthly": "The tax authorities and the Federal Employment Agency send the statistical offices the data they hold every month, as §§ 2 and 3 and the ordinance under § 5 set out."
  };
  const quote = (q) => ({ id: q.id, text: q.text, section: q.section, abbr: q.abbr, url: q.url, cut: !/[.:;]$/.test(q.text.trim()), en: de ? null : EN_LINES[q.id] });

  // ---- the comparison and the criteria a cut must meet (DR-05, A3) ---------------------------------------------------
  const qa = D.compare[A.norm];
  const qb = D.compare[B.norm];
  const shared = c.shared.map((i) => itemName(i.id, lang));
  const onlyB = B.items.filter((i) => !c.shared.some((x) => x.id === i.id)).map((i) => itemName(i.id, lang));
  const row = (id, label, cells, wide = false) => ({ id, label, cells, wide });
  const cal = D.calibration;
  const STATUS = { shown: de ? "belegt" : "proven", assumed: de ? "angenommen" : "assumed", open: de ? "offen" : "open" };
  const CRITERIA = {
    units: [de ? "Dieselben Betriebe" : "The same businesses", de ? `Höchstens ${n(cal.cap)} nach amtlichen Zählungen; dass alle beide Meldungen abgeben, ist angenommen.` : `At most ${n(cal.cap)} by public counts; that all of them file both is assumed.`],
    unit: [de ? "Dieselbe Erhebungseinheit" : "The same survey unit", de ? "A fragt rechtliche Einheiten (§ 3 Abs. 1 HdlDlStatG), B Betriebe (§ 2 ProdGewStatG)." : "A asks legal units (§ 3 (1) HdlDlStatG), B sites (§ 2 ProdGewStatG)."],
    items: [de ? "Dieselben Angaben, gleich abgegrenzt" : "The same items, defined alike", de ? `Teilweise: ${n(shared.length)} von ${n(B.items.length)} Angaben heißen gleich, aber A fragt den Umsatz nach Bundesländern gegliedert (§ 6 HdlDlStatG).` : `Partly: ${n(shared.length)} of ${n(B.items.length)} items share a name, but A asks turnover by Land (§ 6 HdlDlStatG).`],
    binding: [de ? "Keine zwingende Vorgabe" : "No binding rule", de ? "Die Handelserhebungen dienen auch der Erfüllung von Vorgaben der EU:" : "The trade surveys also deliver what EU law asks for:", Q.purpose],
    person: [de ? "Freigabe durch einen Menschen" : "Approval by a person", de ? "Erst in Schritt 5." : "Only at step 5."]
  };
  const criteria = (decision = null) => ev.criteria(decision).map(({ id, status }) => ({ id, status, statusLabel: STATUS[status], name: CRITERIA[id][0], text: id === "person" && decision ? (de ? "In Schritt 5 entschieden." : "Decided at step 5.") : CRITERIA[id][1], quote: CRITERIA[id][2] ? quote(CRITERIA[id][2]) : null }));
  const compare = {
    title: title.compare,
    pair: { A: law(A.norm), B: law(B.norm) },
    criteriaTitle: de ? "Vor einer Streichung prüfen" : "Before a cut, check",
    criteria,
    rows: [
      row("law", de ? "Was der Gesetzestext zeigt" : "What the law text shows", [{ text: de
        ? `Dieselben Unternehmen sind angenommen, nicht belegt. A fragt Unternehmen in Handel und Dienstleistungen über Größenschwellen, B produzierende Betriebe ab 50 tätigen Personen. Beide treffen dasselbe Unternehmen nur, wo ein Handels- oder Dienstleistungsunternehmen einen solchen Betrieb hat. Wie viele das sind, sagt das Gesetz nicht; amtliche Zählungen begrenzen sie auf ${n(cal.cap)}.`
        : `The same businesses are assumed, not proven. A asks businesses in trade and services above size thresholds, B asks producing sites with 50 or more persons. Both reach the same business only where a trade or services business runs such a site. The law doesn't say how many do; public counts cap them at ${n(cal.cap)}.` }], true),
      row("agent", de ? "Lesart des Agenten" : "The agent's reading", [{ text: de
        ? `Für beide dieselben Adressaten und dieselbe Grundgesamtheit: Unternehmen in den Stichproben der Unternehmensstatistiken, bis zu ${n(c.population.units)}. ${n(shared.length)} von ${n(B.items.length)} Angaben gemeinsam: ${shared.join(", ")}; ${onlyB.join(", ")} nur in B. Sicherheit ${num(c.confidence, lang, 2)}.`
        : `The same addressees and the same population for both: businesses in the samples of the business statistics, up to ${n(c.population.units)}. ${n(shared.length)} of ${n(B.items.length)} items shared: ${shared.join(", ").toLowerCase()}; ${onlyB.join(", ").toLowerCase()} only in B. Confidence ${num(c.confidence, lang, 2)}.` }], true),
      // R2: the run's five items for B against the eight monthly ones § 2 lists; the 12 minutes rest on the five.
      row("model", de ? "Wie die Angaben gezählt sind" : "How the items are counted", [{ text: de
        ? `§ 2 ProdGewStatG nennt monatlich 8 Angaben; die ${n(B.items.length)} der Lesung lassen Arbeitsstunden, Lohn- und Gehaltssummen, Auftragseingang und Auftragsbestand weg. Die ${minutes(D.inputs.mergedMinutes.value, lang)} der zusammengelegten Meldung rechnen mit diesen ${n(B.items.length)}; eine andere Zuordnung änderte sie und den Betrag.`
        : `§ 2 ProdGewStatG lists 8 monthly items; the run's ${n(B.items.length)} leave out hours worked, wages and salaries, orders received and orders on hand. The merged report's ${minutes(D.inputs.mergedMinutes.value, lang)} rest on these ${n(B.items.length)}; another mapping would change them and the amount.` }], true),
      row("who", de ? "Wer melden muss" : "Who must report", [{ quotes: qa.who.map(quote) }, { quotes: qb.who.map(quote) }]),
      row("what", de ? "Was gefragt wird" : "What is asked", [{ quotes: qa.what.map(quote) }, { quotes: qb.what.map(quote) }]),
      row("when", de ? "Wie oft" : "How often", [{ quotes: qa.when.map(quote) }, { text: de ? "Monatlich, wie die Liste in § 2 oben sagt (A. I.)." : "Monthly, as the list in § 2 above says (A. I.)." }]),
      row("whom", de ? "An wen" : "To whom", [{ quotes: qa.whom.map(quote), text: de ? `Sonst ${recipientName(A.recipient.de, lang).replace(/^an /, "")}, wie der nachgespielte Lauf es las.` : `Otherwise ${A.recipient.en}, as the replayed run read it.` }, { text: de ? `${recipientName(B.recipient.de, lang).replace(/^an /, "").replace(/^./, (x) => x.toUpperCase())}, wie der nachgespielte Lauf es las.` : `${B.recipient.en.replace(/^./, (x) => x.toUpperCase())}, as the replayed run read it.` }]),
      row("duty", de ? "Die Pflicht" : "The duty", [{ quotes: [quote(qa.duty)] }, { quotes: [quote(qb.duty)] }])
    ],
    // Where the law says "Auskunftspflicht", why the radar counts it as a reporting duty (A2).
    auskunft: ev.auskunft,
    voice: de ? "Grau: die Lesart dieser Seite, nicht die des Agenten." : "Grey: this page's reading, not the agent's.",
    official: de ? `Zitate: konsolidierte Fassung vom ${longDate(F.retrieved, lang)}, nicht amtlich.` : `Quotes: consolidated text of ${longDate(F.retrieved, lang)}, not the official version.`,
    cut: de ? "gekürzt" : "cut here"
  };

  // ---- each option: what happens, an example, the duties, the rulebook or register, who acts (A4, R3) ---------
  const member = (mem, role) => ({ mark: "AB"[c.members.indexOf(mem)], name: law(mem.norm), section: mem.section, abbr: mem.abbr, url: mem.url, role });
  const opt = D.options.find((o) => o.type === "register_retrieval");
  const INFO = {
    merge: {
      happens: de ? "Die Produktionsmeldung entfällt für Betriebe von Unternehmen, die auch die Handelsmeldung abgeben; ihre Angaben gehen mit der Monatsmeldung nach § 11 HdlDlStatG." : "The production report goes for sites of businesses that also file the trade report; its items travel with the monthly report under § 11 HdlDlStatG.",
      example: de ? "Ein Einzelhandelsunternehmen über der Schwelle des § 3 HdlDlStatG mit eigenem Produktionsbetrieb ab 50 tätigen Personen meldet heute monatlich zweimal, danach einmal." : "A retailer above the threshold of § 3 HdlDlStatG with its own production site of 50 or more persons reports twice a month today, once afterwards.",
      duties: [member(A, de ? "bleibt und nimmt die Angaben von B auf" : "stays and takes in B's items"), member(B, de ? "entfällt für Betriebe von Unternehmen, die auch A abgeben" : "goes for sites of businesses that also file A")],
      basisLabel: de ? "Regelwerk" : "Rulebook",
      basis: de ? "Das HdlDlStatG: Die gemeinsame Meldung ist die nach § 11 HdlDlStatG. Dafür müsste § 6 HdlDlStatG die Produktion unter seine Angaben aufnehmen; heute nennt er Umsatz, tätige Personen und Wirtschaftszweig (zu prüfen). Im ProdGewStatG hebt der Entwurf § 9 Abs. 1 auf." : "The HdlDlStatG: the joint report is the one under § 11 HdlDlStatG. For that, § 6 HdlDlStatG would have to take in production among its items; today it lists turnover, persons employed and the sector (to check). In the ProdGewStatG the draft repeals § 9 (1).",
      wording: D.options.find((o) => o.type === "merge").wording,
      note: ev.reach,
      real: { text: de ? "Realer Bezug: Der Regierungsentwurf eines Ersten Unternehmensstatistikreformgesetzes (Bundestagsdrucksache 21/6586 vom 22. Juni 2026) will die Unternehmensstatistiken auf je eine Struktur- und eine Konjunkturerhebung über alle Wirtschaftszweige zusammenführen; am 7. Dezember 2026 nicht verabschiedet." : "A real parallel: the government bill for a first business statistics reform act (Bundestag paper 21/6586, 22 June 2026) would merge the business statistics into one structural and one short-term survey across all sectors; not passed on 7 December 2026.", url: LINKS.bill },
      actors: de ? "Bundesministerium für Wirtschaft und Energie (Gesetzentwurf), Bundestag und Bundesrat, Statistisches Bundesamt und statistische Ämter der Länder (ein Fragebogen statt zwei), die betroffenen Unternehmen." : "The Federal Ministry for Economic Affairs and Energy (the bill), Bundestag and Bundesrat, the Federal Statistical Office and the statistical offices of the Länder (one form instead of two), the businesses concerned.",
      open: de ? "Angenommen oder offen: dieselben Betriebe, die Erhebungseinheit, wie die Angaben gezählt sind." : "Assumed or open: the same businesses, the survey unit, how the items are counted."
    },
    register_retrieval: {
      happens: de ? `Die Handelsmeldung entfällt, soweit die statistischen Ämter die ${n(A.items.length)} Angaben aus vorhandenen Verwaltungsdaten nehmen; die Produktionsmeldung bleibt. Die Unternehmen sparen ${m(F.registerBusinesses)} im Jahr, die Verwaltung wendet ${m(F.registerAdmin)} im Jahr und einmalig ${euros(F.oneOff, lang)} auf.` : `The trade report goes where the statistical offices take its ${n(A.items.length)} items from administrative data they hold; the production report stays. Businesses save ${m(F.registerBusinesses)} a year, the administration spends ${m(F.registerAdmin)} a year and ${euros(F.oneOff, lang)} once.`,
      example: de ? "Ein Einzelhandelsunternehmen über der Schwelle des § 3 HdlDlStatG meldet heute monatlich Umsatz und tätige Personen; danach nehmen die Ämter den Umsatz aus der Umsatzsteuer-Voranmeldung und die Beschäftigten aus den Sozialversicherungsmeldungen." : "A retailer above the threshold of § 3 HdlDlStatG reports turnover and persons employed every month today; afterwards the offices take its turnover from the advance VAT return and its staff from the social insurance notifications.",
      duties: [member(A, de ? "entfällt, soweit das Register die Angaben hat" : "goes where the register holds the items"), member(B, de ? "bleibt" : "stays")],
      basisLabel: "Register",
      basis: de ? "Das Statistikregister beim Statistischen Bundesamt (§ 13 BStatG, § 1 StatRegG). Die Finanzbehörden speisen es aus der Umsatzsteuer mit Umsätzen, Wirtschaftszweig, Name und Anschrift (§ 2 StatRegG), die Bundesagentur für Arbeit mit Beschäftigten und Wirtschaftszweig (§ 3 StatRegG); dazu liefern beide den statistischen Ämtern monatlich Verwaltungsdaten (§§ 1 bis 3 VwDVG)." : "The statistics register at the Federal Statistical Office (§ 13 BStatG, § 1 StatRegG). The tax authorities feed it from VAT with turnover, sector, name and address (§ 2 StatRegG), the Federal Employment Agency with employees and sector (§ 3 StatRegG); both also send the statistical offices administrative data every month (§§ 1 to 3 VwDVG).",
      quotes: Q.register.map(quote),
      wording: opt.wording,
      note: ev.registerName,
      today: de ? "Rechtsgrundlage heute: § 8 Abs. 1 StatRegG erlaubt den Ämtern schon, Angaben aus dem Register zu übernehmen und insoweit nicht zu erheben; die Option macht daraus eine Regel für die Handelsmeldung." : "The law today: § 8 (1) StatRegG already lets the offices take items from the register and not survey them to that extent; the option makes this a rule for the trade report.",
      actors: de ? "Statistisches Bundesamt (führt das Register), statistische Ämter der Länder (führen die Erhebung durch), Finanzbehörden und Bundesagentur für Arbeit (liefern), Bundesministerium für Wirtschaft und Energie (Gesetzesänderung), Bundestag und Bundesrat (beschließen sie)." : "The Federal Statistical Office (keeps the register), the statistical offices of the Länder (run the survey), the tax authorities and the Federal Employment Agency (supply the data), the Federal Ministry for Economic Affairs and Energy (the change in law), the Bundestag and the Bundesrat (pass it).",
      open: de ? `Offen: Die Bundesagentur zählt sozialversicherungspflichtig und geringfügig Beschäftigte, die Handelsmeldung tätige Personen; die Umsatzsteuer liefert Umsätze je Unternehmen, die Handelsmeldung fragt sie nach Bundesländern. ${opt.risk.map((r) => r.de).join(" ")}. Das Register ist im Prototyp simuliert.` : `Open: the employment agency counts employees in insured and in marginal jobs, the trade report persons employed; VAT gives turnover per business, the trade report asks it by Land. ${opt.risk.map((r) => r.en).join(" ")}. The register is simulated in this prototype.`
    },
    keep: {
      happens: de ? `Beide Meldungen bleiben. ${euros(0, lang)} Entlastung, keine Umsetzungskosten, kein Risiko für die Statistik.` : `Both reports stay. ${euros(0, lang)} of relief, no cost to implement, no risk to the statistics.`,
      example: de ? "Das Fachressort begründet, dass die Handelserhebungen auch Vorgaben der EU erfüllen; beide Meldungen bleiben, und die Pflicht steht in der Übersicht der beibehaltenen Berichtspflichten." : "The department states that the trade surveys also deliver what EU law asks for; both reports stay, and the duty goes on the list of reporting duties kept.",
      duties: [member(A, de ? "bleibt" : "stays"), member(B, de ? "bleibt" : "stays")],
      basisLabel: de ? "Warum eine Entscheidung nötig ist" : "Why it needs a decision",
      basis: de ? "Nach den Eckpunkten für ein Berichtsentlastungsgesetz (Kabinett, 2. Dezember 2026) sollen Berichtspflichten entfallen, deren Erforderlichkeit niemand begründet: Die Beweislast liegt bei dem, der eine Pflicht behalten will, und unbegründete Pflichten sollen zum 1. Januar 2028 außer Kraft treten. Als erforderlich gelten insbesondere Vorgaben des EU-Rechts und des Völkerrechts, verfassungsrechtlich gebotene Pflichten und der Schutz eines wichtigen Gemeinwohlbelangs. Beibehalten ist also eine begründete Entscheidung." : "Under the cabinet's key points for a reporting relief act (2 December 2026), reporting duties are to lapse when nobody shows they are needed: the burden of proof lies with whoever wants to keep a duty, and duties without a reason are to lapse on 1 January 2028. Needed are above all what EU law and international law ask for, duties the constitution demands and the protection of an important public interest. Keeping both is therefore a decision with a reason.",
      sources: [{ text: de ? "Bundesregierung: Weniger Berichtspflichten, 2. Dezember 2026" : "Federal Government: fewer reporting duties, 2 December 2026", url: LINKS.relief }, { text: de ? "Erster Fortschrittsbericht zur Föderalen Modernisierungsagenda, 25. Juni 2026: Bund und Länder erstellen Übersichten der Berichtspflichten, die ausnahmsweise bleiben" : "First progress report on the modernisation agenda, 25 June 2026: the federal and state governments list the reporting duties that stay by exception", url: LINKS.progress }],
      reason: de ? "Begründung hier: Die Handelserhebungen dienen nach § 1 Abs. 1 Nr. 2 HdlDlStatG auch der Erfüllung von Vorgaben der EU. Das Dossier hält sie fest, als vom Fachressort zu bestätigen." : "The reason here: under § 1 (1) no. 2 HdlDlStatG the trade surveys also deliver what EU law asks for. The dossier records it, for the department to confirm.",
      quotes: [quote(Q.purpose)],
      actors: de ? "Das Fachressort begründet; die Pflicht kommt in die Übersicht der beibehaltenen Pflichten." : "The department gives the reason; the duty goes on the list of duties kept.",
      open: de ? "Richtig, wenn die Prüfkriterien zeigen, dass die Überschneidung nicht trägt. Offen: ob auch die Produktionsmeldung bleiben muss; das prüft das Fachressort." : "Right when the criteria show that the overlap doesn't hold. Open: whether the production report must stay too; the department checks."
    }
  };
  const info = (type) => ({ ...INFO[type], heads: { happens: de ? "Was passiert" : "What happens", example: de ? "Beispiel" : "Example", duties: de ? "Betroffene Pflichten" : "Duties affected", actors: de ? "Wer handeln müsste" : "Who would act", draft: de ? "Entwurf der Änderung" : "Draft of the change", compare: de ? "Vergleich und Prüfung" : "Compare and check" } });

  // ---- the derivation (DR-06) ------------------------------------------------------------------------------------
  const KIND = { cap: de ? "höchstens, amtliche Zählung" : "at most, public count", law: de ? "aus dem Gesetz" : "from the law", sourced: de ? "Destatis-Tabelle" : "Destatis table", assumed: de ? "angenommen" : "assumed", engine: de ? "berechnet" : "computed" };
  const I = D.inputs;
  const g = D.guide;
  const annex = (x) => (de ? `Leitfaden, Anhang ${x.source.title.match(/Anhang (\d+)/)[1]}, S. ${x.source.page}` : `guide, Annex ${x.source.title.match(/Anhang (\d+)/)[1]}, p. ${x.source.page}`);
  const reason = (x) => (de ? x.reason.de : x.reason.en);
  const PARTS = { einarbeitung_einfach: ["Getting familiar with it", "Einarbeitung"], daten_beschaffen_einfach: ["Getting the data", "Daten beschaffen"], formulare_einfach: ["Filling in the form", "Formulare ausfüllen"], pruefung_einfach: ["Checking", "Prüfung"], uebermittlung_einfach: ["Sending it", "Übermittlung"] };
  const input = (id, name, value, kind, source, link = null) => ({ id, name, value, kind, kindLabel: KIND[kind], source, link });
  const dv = D.derivation;
  const reports = dv.one.reports;
  const inputs = {
    businesses: input("businesses", de ? "Unternehmen, die beide Meldungen abgeben" : "Businesses that file both reports", n(I.businesses.value), "cap", de ? `höchstens so viele: ${n(cal.production.sites)} Betriebe fragt die Produktionserhebung (2025), rund ${n(cal.trade.count)} Unternehmen die Handelserhebung. Dass alle doppelt melden, ist angenommen; der nachgespielte Lauf nahm ${n(cal.before.businesses)} an.` : `at most this many: the production survey asks ${n(cal.production.sites)} sites (2025), the trade survey about ${n(cal.trade.count)} businesses. That all of them file both is assumed; the replayed run had assumed ${n(cal.before.businesses)}.`, cal.production.url),
    perYear: input("perYear", de ? "Meldungen im Jahr" : "Reports a year", n(I.perYear.value), "law", de ? "§ 4 HdlDlStatG: monatlich" : "§ 4 HdlDlStatG: monthly", qa.when[0]?.url),
    minutes: input("minutes", de ? "Minuten je Meldung" : "Minutes a report", minutes(I.minutes.value, lang), "sourced", de ? `${annex(I.minutes)}: fünf einfache Standardaktivitäten` : `${annex(I.minutes)}: five simple standard activities`, g.url),
    wage: input("wage", de ? "Lohnkosten der Wirtschaft je Stunde" : "Wage a business pays an hour", euros(I.wage.value, lang, 2), "sourced", `${annex(I.wage)}: ${reason(I.wage)}`, g.url),
    material: input("material", de ? "Sachkosten je Meldung" : "Material a report", euros(I.material.value, lang, 2), "assumed", reason(I.material)),
    mergedMinutes: input("mergedMinutes", de ? "Minuten der zusammengelegten Meldung" : "Minutes, merged report", minutes(I.mergedMinutes.value, lang), "engine", de ? `${n(I.minutes.value)} + ${n(I.minutes.value)} × (1 − ${n(dv.added.shared)}/${n(dv.added.items)}): B fügt ${n(dv.added.items - dv.added.shared)} von ${n(dv.added.items)} Angaben hinzu` : `${n(I.minutes.value)} + ${n(I.minutes.value)} × (1 − ${n(dv.added.shared)}/${n(dv.added.items)}): B adds ${n(dv.added.items - dv.added.shared)} item of ${n(dv.added.items)}`),
    adminMinutes: input("adminMinutes", de ? "Minuten je Registerabruf" : "Minutes a register lookup", minutes(I.adminMinutes.value, lang), "assumed", reason(I.adminMinutes)),
    // 1.0.0 says "career groups" (Laufbahngruppen); "levels" keeps "group" free for nothing but the glossary's avoid list.
    adminWage: input("adminWage", de ? "Lohnkosten der Bundesverwaltung je Stunde" : "Wage of the federal administration an hour", euros(I.adminWage.value, lang, 2), "sourced", `${annex(I.adminWage)}: ${de ? reason(I.adminWage) : reason(I.adminWage).replace("career groups", "career levels")}`, g.url),
    oneOff: input("oneOff", de ? "Anbindung des Registers, einmalig" : "Connecting the register, once", euros(I.oneOff.value, lang), "assumed", reason(I.oneOff))
  };
  const h = (x) => num(x, lang, 1);
  const derive = (type) => {
    if (type === "keep") return { title: title.derive(type), info: info(type), keep: true };
    const merge = type === "merge";
    const net = merge ? dv.relief : dv.registerNet;
    const steps = merge
      ? (de
        ? [`Meldungen im Jahr: ${n(I.businesses.value)} Unternehmen × ${n(I.perYear.value)} = ${n(reports)}`,
          `Eine Meldung: ${n(reports)} × ${minutes(I.minutes.value, lang)} = ${h(dv.one.hours)} Stunden × ${euros(I.wage.value, lang, 2)} = ${eur(dv.one.personnel)}, dazu ${euros(I.material.value, lang, 2)} je Meldung (${eur(dv.one.material)}) = ${eur(dv.one.cost)}`,
          `Beide Meldungen: 2 × ${eur(dv.one.cost)} = ${eur(dv.both)}`,
          `Zusammengelegt: ${n(reports)} × ${minutes(I.mergedMinutes.value, lang)} = ${h(dv.merged.hours)} Stunden × ${euros(I.wage.value, lang, 2)} = ${eur(dv.merged.personnel)}, dazu ${eur(dv.merged.material)} = ${eur(dv.merged.cost)}`,
          `Entlastung: ${eur(dv.both)} − ${eur(dv.merged.cost)} = ${eur(net)} im Jahr`]
        : [`Reports a year: ${n(I.businesses.value)} businesses × ${n(I.perYear.value)} = ${n(reports)}`,
          `One report: ${n(reports)} × ${minutes(I.minutes.value, lang)} = ${h(dv.one.hours)} hours × ${euros(I.wage.value, lang, 2)} = ${eur(dv.one.personnel)}, plus ${euros(I.material.value, lang, 2)} a report (${eur(dv.one.material)}) = ${eur(dv.one.cost)}`,
          `Both reports: 2 × ${eur(dv.one.cost)} = ${eur(dv.both)}`,
          `Merged: ${n(reports)} × ${minutes(I.mergedMinutes.value, lang)} = ${h(dv.merged.hours)} hours × ${euros(I.wage.value, lang, 2)} = ${eur(dv.merged.personnel)}, plus ${eur(dv.merged.material)} = ${eur(dv.merged.cost)}`,
          `Relief: ${eur(dv.both)} − ${eur(dv.merged.cost)} = ${eur(net)} a year`])
      : (de
        ? [`Meldungen im Jahr: ${n(I.businesses.value)} Unternehmen × ${n(I.perYear.value)} = ${n(reports)}`,
          `Die Unternehmen sparen eine Meldung: ${eur(dv.one.cost)}, wie beim Zusammenlegen gerechnet`,
          `Die Verwaltung ruft ab: ${n(reports)} × ${minutes(I.adminMinutes.value, lang)} = ${h(dv.admin.hours)} Stunden × ${euros(I.adminWage.value, lang, 2)} = ${eur(dv.admin.cost)}`,
          `Netto: ${eur(dv.one.cost)} − ${eur(dv.admin.cost)} = ${eur(net)} im Jahr; dazu einmalig ${euros(dv.oneOff, lang)}, die die Jahreszahl nicht enthält`]
        : [`Reports a year: ${n(I.businesses.value)} businesses × ${n(I.perYear.value)} = ${n(reports)}`,
          `Businesses save one report: ${eur(dv.one.cost)}, priced as for the merge`,
          `The administration looks the data up: ${n(reports)} × ${minutes(I.adminMinutes.value, lang)} = ${h(dv.admin.hours)} hours × ${euros(I.adminWage.value, lang, 2)} = ${eur(dv.admin.cost)}`,
          `Net: ${eur(dv.one.cost)} − ${eur(dv.admin.cost)} = ${eur(net)} a year; ${euros(dv.oneOff, lang)} once on top, which the yearly figure leaves out`]);
    const ids = merge ? ["businesses", "perYear", "minutes", "wage", "material", "mergedMinutes"] : ["businesses", "perYear", "minutes", "wage", "material", "adminMinutes", "adminWage", "oneOff"];
    return {
      title: title.derive(type),
      info: info(type),
      priceTitle: de ? "Woher kommt diese Zahl?" : "Where does this figure come from?",
      formula: de ? "Kosten im Jahr = Unternehmen × Meldungen im Jahr × (Minuten ÷ 60 × Lohn je Stunde + Sachkosten)" : "Cost a year = businesses × reports a year × (minutes ÷ 60 × wage an hour + material)",
      heads: de ? ["Eingabe", "Wert", "Art", "Quelle oder Grund"] : ["Input", "Value", "Kind", "Source or reason"],
      inputs: ids.map((id) => inputs[id]),
      partsTitle: de ? `Die ${minutes(I.minutes.value, lang)} je Meldung: einfache Standardaktivitäten aus ${annex(I.minutes)}` : `The ${minutes(I.minutes.value, lang)} a report: simple standard activities from the ${annex(I.minutes)}`,
      parts: Object.entries(I.minutes.source.parts).map(([k, v]) => ({ name: PARTS[k][de ? 1 : 0], minutes: v })),
      merged: de
        ? `Die zusammengelegte Meldung dauert ${minutes(I.mergedMinutes.value, lang)}: die ${minutes(I.minutes.value, lang)} einer Meldung plus den Anteil der Angaben, den die zweite hinzufügt. ${law(B.norm)} fragt ${n(dv.added.items)} Angaben, ${n(dv.added.shared)} davon fragt ${law(A.norm)} schon; es kommt ${n(dv.added.items - dv.added.shared)} von ${n(dv.added.items)} hinzu.`
        : `A merged report takes ${minutes(I.mergedMinutes.value, lang)}: the ${minutes(I.minutes.value, lang)} of one report plus the share of items the second adds. ${law(B.norm)} asks for ${n(dv.added.items)} items, ${n(dv.added.shared)} of which ${law(A.norm).toLowerCase()} already asks for, so it adds ${n(dv.added.items - dv.added.shared)} of ${n(dv.added.items)}.`,
      assumed: merge
        ? (de ? `Angenommen: dass alle ${n(I.businesses.value)} Unternehmen beide Meldungen abgeben, so viele, wie amtliche Zählungen höchstens zulassen, und ${euros(I.material.value, lang, 2)} Sachkosten je Meldung.` : `Assumed: that all ${n(I.businesses.value)} businesses file both reports, the most public counts allow, and ${euros(I.material.value, lang, 2)} material a report.`)
        : (de ? `Angenommen: ${n(I.businesses.value)} Unternehmen, so viele, wie amtliche Zählungen höchstens zulassen, ${euros(I.material.value, lang, 2)} Sachkosten je Meldung, ${minutes(I.adminMinutes.value, lang)} je Registerabruf und ${euros(I.oneOff.value, lang)} für die Anbindung. Das Register ist simuliert.` : `Assumed: ${n(I.businesses.value)} businesses, the most public counts allow, ${euros(I.material.value, lang, 2)} material a report, ${minutes(I.adminMinutes.value, lang)} a register lookup and ${euros(I.oneOff.value, lang)} to connect the register. The register is simulated.`),
      steps,
      rounding: merge
        ? (de ? `Die Seite rundet auf zwei Stellen in Millionen: ${eur(net)} erscheint als ${m(net)}.` : `The page rounds to two decimals in millions: ${eur(net)} shows as ${m(net)}.`)
        : (de ? `Die Seite rundet auf zwei Stellen in Millionen: ${eur(net)} erscheint als ${m(net)}. Jeder Teil rundet für sich (${m(dv.one.cost)} und ${m(dv.admin.cost)}), darum ergeben die gerundeten Teile ${m(dv.one.cost)} − ${m(dv.admin.cost)} nicht genau ${m(net)}.` : `The page rounds to two decimals in millions: ${eur(net)} shows as ${m(net)}. Each part rounds on its own (${m(dv.one.cost)} and ${m(dv.admin.cost)}), so the rounded parts don't subtract to exactly ${m(net)}.`),
      sensTitle: de ? "Wenn weniger doppelt melden" : "If fewer file both",
      sensNote: de ? "Der Gesetzestext sagt nicht, wie viele beide Meldungen abgeben." : "The law text doesn't say how many file both reports.",
      sensitivity: merge ? D.sensitivity.map((r) => ({ share: r.share, label: de ? `${r.share === 1 ? "Alle" : r.share === 0.5 ? "Die Hälfte" : r.share === 0.25 ? "Ein Viertel" : "Jedes zehnte"}, ${n(r.businesses)}` : `${r.share === 1 ? "All" : r.share === 0.5 ? "Half" : r.share === 0.25 ? "A quarter" : "One in ten"}, ${n(r.businesses)}`, value: m(r.relief) })) : [],
      calibration: de
        ? `Der nachgespielte Lauf nahm für jede Unternehmensstatistik ${n(cal.before.businesses)} Unternehmen an; damit wären es ${m(merge ? cal.before.merge : cal.before.register)}. Amtliche Zählungen, gelesen am ${longDate(cal.retrieved, lang)}, begrenzen sie auf ${n(cal.cap)}.`
        : `The replayed run assumed ${n(cal.before.businesses)} businesses for every business statistic, which gave ${m(merge ? cal.before.merge : cal.before.register)}. Public counts, read on ${longDate(cal.retrieved, lang)}, cap them at ${n(cal.cap)}.`,
      sources: [
        { text: de ? `${cal.production.publisher}: ${cal.production.title}, ${cal.production.year}, ${n(cal.production.lands)} Länder addiert` : `${cal.production.publisher}: ${cal.production.title}, ${cal.production.year}, the ${n(cal.production.lands)} Länder added up`, url: cal.production.url },
        { text: `${cal.trade.publisher}: ${cal.trade.title}, ${de ? "S." : "p."} ${cal.trade.page}`, url: cal.trade.url },
        { text: `${g.publisher}: ${g.title}, ${g.edition}`, url: g.url }
      ],
      engines: de ? "Berechnet von den Rechenmodulen aus Release 1.0.0, wie jede Zahl dieser Seite." : "Computed by release 1.0.0's engines, as every figure on this page."
    };
  };

  return { ladder, typeHeads, lists, title, option, compare, derive, info, quote, legal };
}

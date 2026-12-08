// The page's fixed words in English and German: everything in index.html marked data-i18n (text) or
// data-i18n-attr (attributes), and the glossary. The steps' sentences, with their figures, are in
// js/story.js, the lists' in js/explain.js. The two guides are written out in index.html, one per language.

export const LANGS = ["en", "de"];

/**
 * One word per thing (DR-01), in English and German, and the words a screen must not use for it: the
 * ladder defines each, and tests/glossary.mjs reads every screen for the others. Law quotes and the law's
 * own words in quotation marks (<q>), German on every screen, keep the law's wording, such as the
 * „Anzeigepflicht“ or „Auskunftspflicht“ a statute names (decision E1: the type is Berichtspflicht).
 */
export const GLOSSARY = {
  law: { en: ["law", "laws"], de: ["Vorschrift", "Vorschriften"], avoid: { en: ["statute", "statutes", "legislation"], de: ["Rechtsnorm", "Rechtsnormen", "Bundesgesetze", "Bundesgesetzen"] } },
  section: { en: ["section", "sections"], de: ["Paragraf", "Paragrafen"], avoid: { en: ["paragraph", "paragraphs"], de: ["Paragraph", "Paragraphen"] } },
  sentence: { en: ["sentence", "sentences"], de: ["Satz", "Sätze", "Sätzen"], avoid: { en: ["clause", "clauses"], de: ["Klausel", "Klauseln"] } },
  duty: { en: ["duty", "duties"], de: ["Pflicht", "Pflichten"], avoid: { en: ["obligation", "obligations", "requirement", "requirements"], de: ["Verpflichtung", "Verpflichtungen", "Obliegenheit"] } },
  type: { en: ["duty type", "duty types"], de: ["Pflichtart", "Pflichtarten"], avoid: { en: ["kind of duty", "kinds of duty", "duty category", "duty categories"], de: ["Pflichtenart", "Pflichtenarten", "Pflichtkategorie", "Pflichtkategorien"] } },
  reporting: { en: ["reporting duty", "reporting duties"], de: ["Berichtspflicht", "Berichtspflichten"], avoid: { en: ["notification duty", "notification duties", "reporting obligation", "report duty"], de: ["Meldepflicht", "Meldepflichten", "Anzeigepflicht", "Anzeigepflichten", "Mitteilungspflicht", "Mitteilungspflichten"] } },
  overlap: { en: ["overlap", "overlaps", "overlapping"], de: ["Überschneidung", "Überschneidungen"], avoid: { en: ["duplicate", "duplicates", "duplication", "redundancy"], de: ["Doppelung", "Doppelungen", "Dopplung", "Redundanz", "Duplikat"] } },
  cluster: { en: ["cluster", "clusters"], de: ["Bündel", "Bündeln", "Bündels"], avoid: { en: ["group", "groups", "bundle", "bundles"], de: ["Cluster", "Gruppe", "Gruppen"] } },
  item: { en: ["item", "items"], de: ["Angabe", "Angaben"], avoid: { en: ["data point", "data points", "field", "fields", "attribute", "attributes"], de: ["Merkmal", "Merkmale", "Datenfeld", "Datenfelder", "Datenpunkt"] } },
  pricing: { en: ["pricing"], de: ["Bepreisung"], avoid: { en: ["valuation", "cost estimate"], de: ["Bewertung", "Kostenschätzung"] } }
};

export const COPY = {
  en: {
    "doc.title": "Duty Radar · bureaucracy relief prototype",
    "skip": "Skip to the story",
    "app.name": "Duty Radar",
    "sim.tip": "A replay of the agent's run on 31 real laws. Engines compute every figure; case numbers are assumed. Prototype, not an official federal government service.",
    "strip.note": "An AI agent finds duties whose items overlap and prices the relief of removing one.",
    "foot.note": "Real federal law, a replayed agent run, assumed case numbers. Prototype, not an official service. Version 3.0.0.",
    "steps.label": "The five steps",
    "head.label": "This step",
    "body.label": "Exhibits",
    "turn.label": "Your turn",
    "panel.stage": "What the laws hold",
    "panel.story": "What the agent does",
    "panel.relation": "Left, the laws as the agent reads them; right, what it makes of them.",
    "theme.tip": "Dark or light theme",
    "lang.label": "Language",
    "kpis.label": "Key figures",
    "restart.tip": "Back to the start",
    "ladder.open": "What each number counts",
    "panel.close": "Close the list",
    "agent.tag": "The agent",
    "decide.merge": "Approve merge",
    "decide.register_retrieval": "Approve register lookup",
    "decide.keep": "Keep both, with a reason",
    "decide.record": "Record the decision",
    "decide.first": "Choose one of the three options above first.",
    "decide.lead": "Your turn",
    "decide.ask": "Choose an option above: an approval cuts one reporting duty; keeping both needs a reason.",
    "byline.label": "Built by",
    "byline.linkedin": " on LinkedIn (opens in a new tab)",
    "byline.website": "Victor Pflüger's website (opens in a new tab)",
    "byline.tip": "Website",
    "boot": "Starting Duty Radar…",
    "step": "Step"
  },
  de: {
    "doc.title": "Pflichten-Radar · Prototyp für Bürokratieabbau",
    "skip": "Zur Erzählung springen",
    "app.name": "Pflichten-Radar",
    "sim.tip": "Ein nachgespielter Lauf des Agenten auf 31 echten Vorschriften. Rechenmodule ermitteln jede Zahl; Fallzahlen sind angenommen. Prototyp, kein amtliches Angebot des Bundes.",
    "strip.note": "Ein Agent mit KI findet Pflichten, deren Angaben sich überschneiden, und bepreist die Entlastung.",
    "foot.note": "Echtes Bundesrecht, nachgespielter Agentenlauf, angenommene Fallzahlen. Prototyp, kein amtliches Angebot. Version 3.0.0.",
    "steps.label": "Die fünf Schritte",
    "head.label": "Dieser Schritt",
    "body.label": "Abbildungen",
    "turn.label": "Sie sind dran",
    "panel.stage": "Was die Vorschriften enthalten",
    "panel.story": "Was der Agent tut",
    "panel.relation": "Links die Vorschriften, wie der Agent sie liest; rechts, was er daraus macht.",
    "theme.tip": "Dunkles oder helles Design",
    "lang.label": "Sprache",
    "kpis.label": "Kennzahlen",
    "restart.tip": "Zurück zum Anfang",
    "ladder.open": "Was jede Zahl zählt",
    "panel.close": "Liste schließen",
    "agent.tag": "Der Agent",
    "decide.merge": "Zusammenlegen freigeben",
    "decide.register_retrieval": "Registerabruf freigeben",
    "decide.keep": "Beide behalten, begründet",
    "decide.record": "Entscheidung festhalten",
    "decide.first": "Wählen Sie zuerst oben eine der drei Optionen.",
    "decide.lead": "Sie sind dran",
    "decide.ask": "Wählen Sie oben eine Option: Eine Freigabe streicht eine Berichtspflicht; wer beide behält, begründet es.",
    "byline.label": "Erstellt von",
    "byline.linkedin": " auf LinkedIn (öffnet in einem neuen Tab)",
    "byline.website": "Website von Victor Pflüger (öffnet in einem neuen Tab)",
    "byline.tip": "Website",
    "boot": "Pflichten-Radar startet…",
    "step": "Schritt"
  }
};

/** A fixed word in a language. */
export const t = (lang, key) => COPY[lang]?.[key] ?? COPY.en[key] ?? key;

/** Writes the fixed words of one language into the page (data-i18n, data-i18n-attr="attr:key;…"). */
export function applyCopy(lang, root = document) {
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(lang, el.dataset.i18n);
  for (const el of root.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [attr, key] = pair.split(":");
      el.setAttribute(attr.trim(), t(lang, key.trim()));
    }
  }
  document.title = t(lang, "doc.title");
}

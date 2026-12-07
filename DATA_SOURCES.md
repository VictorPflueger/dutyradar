# Data sources

Every source of Duty Radar's figures and statements with its address, date and terms, and every assumption, for version 2.3.0. The figures are release 1.0.0's: its engines computed them when its run R1 was replayed, with the businesses that can file both reports capped at public counts (Calibration, below; README, Where the figures come from).

## Federal law texts

gesetze-im-internet.de, published by the Federal Ministry of Justice and juris (<https://www.gesetze-im-internet.de/hinweise.html>). Retrieved on 19 November 2026 through the public daily archive QuantLaw/gesetze-im-internet (<https://github.com/QuantLaw/gesetze-im-internet>, branch `data`, commit `0d22c0e8e411a1d43d9e586ff87ce53cc86e66f1`), which stores the host's files unchanged: 31 laws, 778 paragraphs, 4,904 sentences. Free to use and reuse. The consolidated texts are not the official version, which is the Federal Law Gazette (Bundesgesetzblatt); the page says so under each law sentence it shows.

Every law quote on the page is cut word for word from that snapshot, as release 1.0.0 stored it in `data/corpus/` at commit `7377619` (`tests/quotes.mjs`). New in 2.3.0: what the trade surveys serve (§ 1 (1) HdlDlStatG, among them EU reporting), the statistics register (§ 13 (1) BStatG), taking items from it instead of surveying them (§ 8 (1) StatRegG) and the monthly administrative data of the tax authorities and the Federal Employment Agency (§ 1 (1) VwDVG). The duty to answer a federal survey is § 15 BStatG.

## Cost method

Statistisches Bundesamt (Destatis), "Leitfaden zur Ermittlung und Darstellung des Erfüllungsaufwands in Regelungsvorhaben der Bundesregierung", 8th edition, February 2026 (<https://www.destatis.de/DE/Themen/Staat/Buerokratiekosten/Publikationen/Downloads-Buerokratiekosten/leitfaden-erfuellungsaufwand.pdf?__blob=publicationFile>), SHA-256 `cb8e8d77831f2442ea697456a8e0a0c952979dfa391a30e23d4014e2b42f2672`. Reproduction permitted with the source stated.

| Value | From the guide |
|---|---|
| €38.60 an hour for businesses, all sectors, average qualification | Anhang 6, p. 72 (as of 2025) |
| €44.40 an hour for the federal administration, average | Anhang 8, p. 76 (as of 2025) |
| 10 min per report | Anhang 4, p. 69: the simple standard activities, summed (3 + 2 + 3 + 1 + 1) |

A report costs businesses × reports a year × (minutes / 60 × wage + material), with 12 reports a year: monthly, as § 4 HdlDlStatG sets it. With the 22,217 businesses of the calibration, each monthly report costs €1.85m a year (€1,848,454.40), both together €3.70m. Merging keeps the report under § 11 HdlDlStatG and adds the minutes for the share of items it didn't ask for yet, one item of five: one report of 12 min (€2,191,484.88 a year) instead of two of 10 min, up to €1.51m a year less (€1,505,423.92). A register retrieval drops that report for businesses (€1.85m) and costs the administration 2 min per retrieval at €44.40 an hour (€0.39m, exactly €394,573.92), €1.45m net (€1,453,880.48). On the page, “Where does this figure come from?” shows each of these steps.

## Calibration

New in 2.2.0. Release 1.0.0 assumed 60,000 businesses for every business statistic, because the OnDEA database of Destatis was not reachable. A business can file both reports only if both surveys ask it, so the smaller survey caps the businesses a merge can relieve. Two public counts give that cap:

| Count | Source | Read on |
|---|---|---|
| 22,217 sites with 50 or more persons in manufacturing, mining and quarrying, 2025: the yearly result of the production survey's monthly reporting group. The page lists the 16 Länder and no total for Germany; 22,217 is their sum. | Statistische Ämter des Bundes und der Länder, "Beschäftigte und Umsatz der Betriebe im Verarbeitenden Gewerbe" (<https://www.statistikportal.de/en/node/410>) | 27 November 2026 |
| About 41,300 legal units in the reporting group of the monthly trade and services surveys, 2025 | Statistisches Bundesamt (Destatis), "Qualitätsbericht Konjunkturstatistiken im Handel und Dienstleistungsbereich 2025", published 15 October 2025, p. 12 (<https://www.destatis.de/DE/Methoden/Qualitaet/Qualitaetsberichte/Gross-Einzelhandel/konjunkturstatistik-handel-dienstleistung-2025.pdf?__blob=publicationFile&v=2>) | 27 November 2026 |

The smaller count, 22,217, is the cap. The two count different things, sites and legal units, so the cap bounds the businesses in both surveys rather than counting them. `tools/build-story.mjs` keeps both counts as published; before the decision, 1.0.0's assumption editor sets both duties to the cap and 1.0.0's engines price the options again. That all 22,217 file both reports stays an assumption, so the page says “up to”.

OnDEA (<https://www.ondea.de/>), the Destatis database of compliance cost: not probed. It answered with an error on 27 November 2026, so its case numbers for these two reports remain unread.

What changed: with R1's 60,000 businesses the merge saved €4.07m a year (€4,065,600) and the register lookup €3.93m net (€3,926,400). At 22,217 the merge saves up to €1.51m a year (€1,505,423.92) and the register lookup up to €1.45m net (€1,453,880.48). If only half, a quarter or a tenth of them file both, the merge saves €0.75m, €0.38m or €0.15m; the page shows these four shares beside the derivation.

## Targets

| Target | Source | Read on |
|---|---|---|
| At least a third fewer reporting and information duties on businesses ("Berichts- und Auskunftspflichten zulasten der Wirtschaft"), agreed by the federal and state governments on 4 December 2025 | Federal Government, Föderale Modernisierungsagenda (<https://www.bundesregierung.de/breg-de/schwerpunkte/wirksam-regieren/foederale-modernisierungsagenda-2397632>), page as of 25 June 2026 | 7 December 2026 |
| A third fewer reporting duties, half the documentation duties | Federal Ministry for Digital Transformation and State Modernisation, PflichtenLichten (<https://bmds.bund.de/themen/staatsmodernisierung/buerokratierueckbau/pflichtenlichten>) | 7 December 2026 |

What the radar counts against them: 320 reporting duties of all addressees, 277 at businesses and 43 at the administration, a third of which is 107; and 94 documentation duties, half of which is 47. Unlike the agenda it leaves out information given on request, which it types as information duties, and it counts the administration's reporting duties in. The page says so beside the targets. It compares with these benchmarks; it doesn't measure the national progress.

## Duty types

Six types, after PflichtenLichten's list: reporting, information, proof, documentation, control and evaluation duties, typed by release 1.0.0's classifier in run R1. The ladder counts each at businesses and at the administration from `data/inventory.js` (`tests/inventory.mjs`). Statistics acts call the duty to answer a survey "Auskunftspflicht" (§ 15 BStatG, § 11 HdlDlStatG, § 9 ProdGewStatG); the radar counts it, like the agenda, among the reporting duties. A known blur: of the 48 duties whose sentence says "Auskunftspflicht" or "auskunftspflichtig", run R1 typed 15 as reporting, 31 as information, 1 as proof and 1 as documentation duties; the page says so on the ladder.

The word "Informationspflicht" is wider in the cost method: § 2 (2) NKRG (<https://www.gesetze-im-internet.de/nkrg/__2.html>, read on 7 December 2026) and the compliance-cost guide call every duty to obtain, keep or send data for authorities or third parties an information duty. The guide's definition was read in its September 2022 edition (<https://soziales.thueringen.de/fileadmin/user_upload/Gesundheit/Dateien/Krankenhauszukunftsfonds/erfuellungsaufwand-handbuch.pdf>, p. 18), as the February 2026 PDF did not open in the tools used on 7 December 2026. The radar uses the word more narrowly, and the ladder says so.

## Options and their real-world parallels

| Statement on the page | Source | Read on |
|---|---|---|
| A government bill for a first business statistics reform act would merge the business statistics into one structural and one short-term survey across all sectors | Bundestag paper 21/6586 of 22 June 2026 (<https://dserver.bundestag.de/btd/21/065/2106586.pdf>); Bundesrat statement of 10 July 2026, paper 21/7559 of 12 August 2026; hearing on 14 October 2026. Not passed on 7 December 2026: the Bundestag is to vote on it without debate on 10 December 2026 (<https://www.bundestag.de/dokumente/textarchiv/2026/kw50-de-abschliessende-beratungen-1154866>) | 7 December 2026 |
| Key points for a reporting relief act: reporting duties nobody shows to be needed are to lapse; the burden of proof lies with whoever keeps one; unjustified duties are to lapse on 1 January 2028; EU and international law, the constitution and important public interests count as reasons | Federal Government, cabinet of 2 December 2026 (<https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/weniger-berichtspflichten-2463368>) | 7 December 2026 |
| The federal and state governments list the reporting duties that stay by exception | First progress report on the modernisation agenda, 25 June 2026 (<https://www.bundesregierung.de/resource/blob/2196306/2445318/98baa702bc15bb8c0bc8894856da1bdc/2026-06-26-fortschrittsbericht-modernisierung-data.pdf?download=1>) | 7 December 2026 |

Status of the bill on 7 December 2026: not passed. The Bundestag's final vote is scheduled for 10 December 2026. If it passes as drafted, from 1 January 2027 its Article 2 replaces the monthly list of § 2 ProdGewStatG and its Article 5 changes § 11 (3) HdlDlStatG; § 9 (1) ProdGewStatG and § 11 (1) HdlDlStatG, the two duties the page prices, stay as they are. The page quotes the law as of 19 November 2026 and would then need a new snapshot.

The page's own readings, marked as such: the merge's draft, written by release 1.0.0, repeals § 9 (1) ProdGewStatG in full, the duty to answer every survey under §§ 2 to 6a, not only for the businesses the relief counts; legal drafting would have to limit it. The register lookup's draft says "Unternehmensregister"; only the statistics register under § 13 BStatG can be meant, not the company register under § 8b HGB. That 4 of the 8 monthly items of § 2 ProdGewStatG are missing from run R1's reading of production statistics § 9, and that the merged report's 12 minutes rest on its 5 items, is shown in the comparison.

## Assumptions

Release 1.0.0 labelled each of these Annahme (assumption) with its reason, in its `data/params/` files; 2.2.0 replaced its 60,000 businesses with the calibration's cap. Of the five criteria a cut must meet, one is assumed (the same businesses) and three are open (the same survey unit, the same items defined alike, no binding rule) until a person approves.

| Value | Its reason |
|---|---|
| Up to 22,217 businesses file both reports | 2.2.0: capped at public counts (Calibration); that all of them file both is assumed |
| €0.50 material per report | Postage and material cost assumed as a flat rate |
| 2 min per register retrieval, by a federal authority | An automated register retrieval, assumed until calibration |
| €250,000 once to connect the register | The specification's example value, assumed until calibration |

## Simulated

The agent's run is a replay of release 1.0.0's run R1, which was written by hand with 1.0.0's run author, not recorded from a model; 1.0.0's engines computed every figure in it. The priced cluster was chosen there, for this demo: it is the only one whose duties all fall due monthly and come from two acts; the agent ranked no clusters. The statistics register is simulated: no register is called.

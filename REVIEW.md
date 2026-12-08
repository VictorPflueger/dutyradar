# Reviews

What 2.3.0 was checked against before release, on 7 December 2026: a cold read of nine questions a domain expert from public administration asks. The partner review and the design reviews further down are 2.2.0's, of 27 November 2026; 2.3.0 keeps the five steps, the key figures' place and the guide they judged. The record names no one.

## Cold read of 2.3.0

An agent that had seen neither the code nor the documents read only screenshots at 1280 × 720, light, with the guide closed: the five steps; the ladder's rungs for laws and duty types; the 48 clusters; the comparison with its criteria; each option's panel, also scrolled down; and the state after approving the merge and after keeping both. It answered as a domain expert from public administration and had to answer all nine questions correctly, and never take an overlap for a cut. A fresh agent read the English screens, another the German ones, in each of two rounds. The answers below are the second round's, word for word, on the screens of commit 217d414, but for one word: in k1 the English reader repeated the page's verb for what an act does for an ordinance, a stock word in Vici's writing rules; the record and the page now say "authorises", as the English translation of Article 80 of the Basic Law does.

### What the first round changed

Round 1 matched every question in both languages. Its notes led to these changes:

- The merge's reason said both duties ask for the same items. They share 4 of 5, so it says their items largely overlap.
- After Keep both, the relief tile said "kept, no relief". It says both are kept and nothing is saved.
- The merge's rulebook line names where the joint report lives, § 11 HdlDlStatG, and the section the draft repeals, § 9 (1) ProdGewStatG.
- Keep both says what stays open: whether the production report must stay too, for the department to check.
- The target box cites the agenda by name and date.

### k1: How do act, ordinance, law, section, sentence and duty relate?

German: Wie hängen Gesetz, Verordnung, Vorschrift, Paragraf, Satz und Pflicht zusammen?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | A law is an act or an ordinance: the 31 laws are 19 acts and 12 ordinances. An act is passed by the Bundestag with the Bundesrat taking part; an ordinance is issued by the federal government or a ministry only where an act authorises it (Art. 80 Basic Law) and may spell out an act's duty without doubling it. A law has sections (778), divided into subsections of sentences (4,904). A duty is a sentence that makes someone do something: 745 confirmed of 870 flagged; a section may hold several. | “Law” is the umbrella: 31 laws = 19 acts (passed by the Bundestag, Bundesrat taking part) + 12 ordinances (issued by government or a ministry only where an act authorises it, Art. 80 Basic Law; may spell out an act's duty without doubling it). They hold 778 sections (§), split into subsections (1), (2) of sentences; 4,904 sentences, all read. 870 are flagged, 745 confirmed as duties, 125 discarded. A duty is one sentence making someone do something; a section may hold several. [01, 02, 04] | yes |
| German | Vorschrift ist der Oberbegriff: Die 31 Vorschriften sind 19 Gesetze und 12 Verordnungen. Ein Gesetz beschließt der Bundestag unter Mitwirkung des Bundesrats; eine Verordnung erlässt die Bundesregierung oder ein Ministerium nur aufgrund einer Ermächtigung in einem Gesetz (Art. 80 GG); sie kann dieselbe Pflicht präzisieren, ohne sie zu verdoppeln. Eine Vorschrift hat Paragrafen (778), gegliedert in Absätze aus Sätzen (4.904). Eine Pflicht ist ein Satz, der jemandem ein Tun auferlegt: 745 bestätigt von 870 markierten; ein Paragraf kann mehrere enthalten. | Kette, in der jede Zahl einen Teil der darüberstehenden zählt: 31 Vorschriften = 19 Gesetze (Bundestag unter Mitwirkung des Bundesrats) + 12 Verordnungen (Bundesregierung oder Ministerium, nur aufgrund gesetzlicher Ermächtigung, Art. 80 GG; präzisieren eine Pflicht, ohne sie zu verdoppeln). Darin 778 Paragrafen, gegliedert in Absätze aus 4.904 Sätzen (kleinste gelesene Einheit). Pflicht = Satz, der jemandem ein Tun auferlegt: 870 Sätze per Muster markiert, 745 bestätigt, 125 verworfen; ein Paragraf kann mehrere Pflichten enthalten. Die 745 fallen in 6 Pflichtarten. [01, 02, 04] | yes |

### k2: Which duty types does the radar cover; how do reporting, information and documentation duties differ; does the statistical duty to answer surveys belong to them?

German: Welche Pflichtarten deckt das Radar ab; wie unterscheiden sich Berichts-, Informations- und Dokumentationspflicht; gehört die statistische Auskunftspflicht dazu?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | Six duty types, after PflichtenLichten: reporting (320), information (152), proof (130), documentation (94), control (45) and evaluation (4). A reporting duty sends an authority information of its own accord, regularly or on a set occasion (277 at businesses, 43 at the administration); an information duty gives information on request in a single case or informs third parties; a documentation duty records and keeps records without sending them. The statistics acts' Auskunftspflicht counts as a reporting duty, as for the federal and state governments; of the 48 duties whose sentence says it, the replayed run typed 15 as reporting and 31 as information duties. | Six PflichtenLichten types: reporting 320, information 152, proof 130, documentation 94, control 45, evaluation 4. Reporting = sending data to an authority of one's own accord, regularly or on set occasions; information = answering a request in a single case or informing third parties (§ 2 (2) NKRG uses the term more broadly); documentation = keeping records without sending them. Yes: the statistical Auskunftspflicht (§ 15 BStatG) counts as reporting; still, of 48 duties naming it, the run files 15 as reporting, 31 as information. [02-b, 03, 04, 05] | yes |
| German | Sechs Pflichtarten, angelehnt an PflichtenLichten: Berichtspflicht (320), Informationspflicht (152), Nachweispflicht (130), Dokumentationspflicht (94), Kontrollpflicht (45), Evaluierungspflicht (4). Eine Berichtspflicht übermittelt von sich aus Angaben an eine Behörde, regelmäßig oder bei festem Anlass (277 Unternehmen, 43 Verwaltung); eine Informationspflicht erteilt Auskunft auf Verlangen im Einzelfall oder informiert Dritte; eine Dokumentationspflicht zeichnet auf und bewahrt auf, ohne zu übermitteln. Die statistische Auskunftspflicht zählt das Radar wie Bund und Länder zu den Berichtspflichten; von 48 Pflichten, deren Satz „Auskunftspflicht“ enthält, führt der nachgespielte Lauf 15 als Berichts- und 31 als Informationspflicht. | Sechs Pflichtarten: Berichts- 320, Informations- 152, Nachweis- 130, Dokumentations- 94, Kontroll- 45, Evaluierungspflicht 4. Berichtspflicht: übermittelt von sich aus Angaben an eine Behörde, regelmäßig oder bei festem Anlass. Informationspflicht: Auskunft auf Verlangen im Einzelfall oder Information Dritter (enger als § 2 Abs. 2 NKRG). Dokumentationspflicht: aufzeichnen und aufbewahren, ohne zu übermitteln. Statistische Auskunftspflicht (§ 15 BStatG): ja, das Radar zählt sie wie Bund und Länder zu den Berichtspflichten; doch der Lauf führte von 48 „Auskunftspflicht“-Sätzen nur 15 als Berichts-, 31 als Informationspflicht. [03, 03-b, 04, 05, 07-d] | yes |

### k3: What exactly does "a third fewer" count, and how does the official target read?

German: Was genau zählt „ein Drittel weniger“, und wie lautet das amtliche Ziel?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | It counts reporting duties: in these laws 320 of every addressee, the administration's 43 included; a third of them is 107. Documentation duties are to halve, 94 to 47. Officially the federal and state governments' modernisation agenda of 4 December 2025 wants at least a third fewer reporting and information duties on businesses ("Berichts- und Auskunftspflichten zulasten der Wirtschaft"); PflichtenLichten names reporting duties −⅓ and documentation duties −½. Unlike the agenda, the radar leaves out information given on request and counts the administration in. | It counts duties, not euros: the 320 reporting-duty sentences in the 31 laws, of every addressee (277 businesses, 43 administration); a third is 107, so the KPI shows 0 of 107, 1 after an approved merge. Documentation: 94, target 47. Official: federal-state modernisation agenda (4 December 2025) – a third fewer “duties of businesses to report or to give information”; PflichtenLichten – reporting −⅓, documentation −½; deadline and base not shown. Unlike the agenda, the radar leaves out information on request and adds the administration's 43. [01, 02, 02-b, 13] | yes |
| German | Es zählt Berichtspflichten: in diesen Vorschriften 320 aller Adressaten, die 43 der Verwaltung eingeschlossen; ein Drittel davon sind 107. Dokumentationspflichten sollen sich halbieren, 94 auf 47. Amtlich wollen Bund und Länder nach der Föderalen Modernisierungsagenda vom 4. Dezember 2025 mindestens ein Drittel der Berichts- und Auskunftspflichten zulasten der Wirtschaft abschaffen; PflichtenLichten nennt Berichtspflichten −⅓ und Dokumentationspflichten −½. Anders als die Agenda lässt das Radar Auskünfte auf Verlangen weg und zählt die Verwaltung mit. | Gezählt werden gestrichene Berichtspflichten (Pflicht-Sätze), nicht Meldungen oder Euro: 320 Berichtspflichten aller Adressaten in den 31 Vorschriften (277 Unternehmen, 43 Verwaltung), Ziel 107; dazu 94 Dokumentationspflichten, Ziel 47. Kopfzeile „0 von 107“, nach freigegebenem Zusammenlegen „1 von 107“. Amtlich: −⅓ Berichts- und Auskunftspflichten zulasten der Wirtschaft (Föderale Modernisierungsagenda, 4. Dezember 2025) sowie −⅓ Berichts-, −½ Dokumentationspflichten (PflichtenLichten, Bundesministerium für Digitales und Staatsmodernisierung). Abweichung: Das Radar lässt Auskünfte auf Verlangen weg und zählt die 43 Berichtspflichten der Verwaltung mit. [01, 03, 13] | yes |

### k4: What is a cluster, and by which rules does it form?

German: Was ist ein Bündel, und nach welchen Regeln entsteht es?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | A cluster holds duties of any type that the agent found asking the same addressees for overlapping items, from at least two laws or to two recipients; 48 clusters hold 203 duties. Rules: only confirmed duties with the same addressee and the same population, from different sections, are compared; overlap is the items both ask for over all their items; two duties link at 0.5 or more, or 0.3 if they share a core item; a cluster takes only duties linked to all its members and needs two laws or two recipients; confidence is the overlap times the least certain reading. | A cluster: duties asking the same addressees for overlapping items; it prompts a check, cuts nothing (48 clusters, 203 duties). Rules: 1) only confirmed duties, same addressee and population, different sections; 2) overlap = shared items ÷ all items of both; 3) link at ≥0.5, or ≥0.3 with a shared core item (company data, persons employed, turnover, energy use, sector, wages, tax numbers); 4) all members linked pairwise; needs two laws or two recipients; 5) confidence = cluster overlap × confidence of the least certain reading. [03-b, 06] | yes |
| German | Ein Bündel hält Pflichten gleich welcher Art, die laut Agent dieselben Adressaten nach sich überschneidenden Angaben fragen, aus mindestens zwei Vorschriften oder an zwei Empfänger; 48 Bündel halten 203 Pflichten. Regeln: Verglichen werden nur bestätigte Pflichten mit demselben Adressaten und derselben Grundgesamtheit aus verschiedenen Paragrafen; Überschneidung ist der Anteil gemeinsamer an allen Angaben; zwei Pflichten hängen zusammen ab 0,5, oder ab 0,3 bei einer gemeinsamen Kernangabe; ein Bündel nimmt nur Pflichten auf, die mit allen zusammenhängen, und braucht zwei Vorschriften oder zwei Empfänger; Sicherheit ist Überschneidung mal unsicherste Lesung. | Gruppe von Pflichten, die laut Agent dieselben Adressaten nach sich überschneidenden Angaben fragen; Prüfanlass, keine Streichliste. Regeln: nur bestätigte Pflichten mit gleichem Adressaten und gleicher Grundgesamtheit aus verschiedenen Paragrafen; Überschneidung = gemeinsame ÷ alle Angaben beider Pflichten; Zusammenhang ab 0,5, oder ab 0,3 bei geteilter Kernangabe (Stammdaten, Beschäftigte, Umsatz, Energieverbrauch, Branche, Löhne, Steuernummern); jedes Mitglied hängt mit allen zusammen; mindestens zwei Vorschriften oder Empfänger; Sicherheit = Bündel-Überschneidung × unsicherste Lesung. 48 Bündel, 203 Pflichten; 16 Bündel teilen nur Stammdaten (eher Once-Only). [03-b, 05, 06] | yes |

### k5: Can the 203 duties be cut?

German: Können die 203 Pflichten gestrichen werden?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | No. The 203 are candidates to check, not a list of cuts: an overlap prompts a check, and a duty goes only after a person's approval. 100 of them share more than master data, 103 in 16 clusters only master data, rather candidates for once-only; 2 are priced. Even for those, five criteria apply before a cut: none shown, one assumed, four open. | No: they are overlaps “to check, not to cut”; a duty goes only after a person approves. Of 203 duties in 48 clusters, 100 share more than master data (32 clusters), 2 are priced. The 103 in 16 master-data-only clusters suit once-only rather than cuts. Readings are rule-based, some wrong. For the priced pair none of 5 criteria is shown (1 assumed, 4 open); approving merge or register lookup cuts 1 reporting duty of 107. 47 clusters wait for a person. [01, 05, 06, 08, 12, 13] | yes |
| German | Nein. Die 203 sind Prüfkandidaten, keine Streichliste: Eine Überschneidung löst eine Prüfung aus, gestrichen wird erst nach einer Freigabe durch einen Menschen. 100 teilen mehr als Stammdaten, 103 in 16 Bündeln nur Stammdaten, eher Kandidaten für Once-Only; 2 sind bepreist. Auch für sie gelten vor einer Streichung fünf Prüfkriterien: keines belegt, eines angenommen, vier offen. | Nein, nicht pauschal. Die Kopfzeile nennt sie „Prüfkandidaten, keine Streichliste“; eine Überschneidung löst nur eine Prüfung aus, gestrichen wird erst nach menschlicher Freigabe in Schritt 5. 103 Pflichten (16 Bündel) teilen nur Stammdaten, eher Once-Only-Kandidaten; 100 (32 Bündel) teilen mehr. Bepreist sind nur 2 Pflichten in 1 Bündel; selbst dort sind von 5 Prüfkriterien keines belegt, 1 angenommen, 4 offen, und Zusammenlegen streicht 1 Berichtspflicht (§ 9 Abs. 1 ProdGewStatG), nicht 2. Manche Lesarten des Agenten sind falsch; 47 Bündel warten. [01, 05, 06, 08, 13] | yes |

### k6: Why do the trade and production reports stand on the right at step 3?

German: Warum steht das Paar Handel/Produktion rechts in Schritt 3?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | It was chosen for this demo, not ranked by the agent: it is the only cluster whose duties all fall due monthly and come from two acts, trade and services statistics § 11 (A) and production statistics § 9 (B), which share 4 items: persons employed, sector, turnover and company data. The other 47 clusters are not priced. | Because they are the one cluster the demo prices: “chosen for this demo as the only cluster of monthly duties from two acts”; the other 47 are not priced. A = Trade and services statistics § 11, B = Production statistics § 9, both survey Auskunftspflichten counted as reporting duties; they share persons employed, sector, turnover and company data, confidence 0.72. Size did not decide: a 16-duty cluster (confidence 0.23) stays unpriced. Scope: up to 22,217 sites, 0.53 million reports a year. [03-b, 05, 06, 06-b] | yes |
| German | Es ist für diese Demo gewählt, nicht vom Agenten gerankt: das einzige Bündel, dessen Pflichten alle monatlich fällig sind und aus zwei Gesetzen stammen, Handels- und Dienstleistungsstatistik § 11 (A) und Produktionsstatistik § 9 (B); sie teilen 4 Angaben: Beschäftigte, Branche, Umsatz und Stammdaten. Die 47 anderen Bündel sind nicht bepreist. | Rechts zeigt Schritt 3 ein einzelnes Beispiel („Ein Bündel von 48: Pflicht A und Pflicht B“): Handels- und Dienstleistungsstatistik § 11 (A) und Produktionsstatistik § 9 (B). Begründung: „Für diese Demo gewählt, als einziges Bündel mit nur monatlichen Pflichten aus zwei Gesetzen“; die 47 anderen sind nicht bepreist. Gemeinsam: Beschäftigte, Branche, Umsatz, Stammdaten (B zusätzlich Produktion), Sicherheit 0,72. Also Demo-Auswahl, kein Ranking: Das größte Bündel (Gewerbeordnung/Bewachungsgewerbe) hat 16 Pflichten; in der Bündelliste steht Handel/Produktion oben, weil „das bepreiste zuerst“ kommt. [05, 06, 06-b] | yes |

### k7: In which law would the duties be merged, and who would have to act?

German: In welchem Gesetz würden die Pflichten zusammengelegt, und wer müsste handeln?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | In the HdlDlStatG: the joint report is the monthly one under § 11 HdlDlStatG; the draft repeals § 9 (1) ProdGewStatG, whose items go with it, and repeals it in full, which legal drafting would have to limit. Acting: the Federal Ministry for Economic Affairs and Energy (the bill), Bundestag and Bundesrat, the Federal Statistical Office and the statistical offices of the Länder, and the businesses concerned. | Merged in the HdlDlStatG: the joint report is the monthly one under § 11 HdlDlStatG, taking in B's items; the draft repeals § 9 (1) ProdGewStatG in full, so drafting must limit it to the ≤22,217 sites counted (no HdlDlStatG amendment shown). Acting: Federal Ministry for Economic Affairs and Energy (bill), Bundestag and Bundesrat, Federal Statistical Office and Länder statistical offices (one form instead of two), businesses. Parallel: bill 21/6586 (one structural, one short-term survey across sectors), not passed by 7 December 2026. [08, 09, 09-b, 13] | yes |
| German | Im HdlDlStatG: Die gemeinsame Meldung ist die monatliche nach § 11 HdlDlStatG; der Entwurf hebt § 9 Abs. 1 ProdGewStatG auf, dessen Angaben mit ihr gehen, und zwar ganz, was die Legistik begrenzen müsste. Handeln müssten das Bundesministerium für Wirtschaft und Energie (Gesetzentwurf), Bundestag und Bundesrat, das Statistische Bundesamt und die statistischen Ämter der Länder sowie die betroffenen Unternehmen. | Laut Prototyp im HdlDlStatG: Gemeinsame Meldung wäre die nach § 11 Abs. 1 HdlDlStatG, die die Angaben der Produktionsmeldung aufnimmt. Der Änderungsentwurf hebt § 9 Abs. 1 ProdGewStatG auf („Entwurf, rechtlich zu prüfen“), laut eigenem Hinweis zu weit: für alle Erhebungen nach §§ 2 bis 6a statt nur die bis zu 22.217 Betriebe. Handeln müssten: Bundesministerium für Wirtschaft und Energie (Gesetzentwurf), Bundestag und Bundesrat, Statistisches Bundesamt und statistische Ämter der Länder (ein Fragebogen statt zwei), die betroffenen Unternehmen. [08, 09, 09-b] | yes |

### k8: From which register would the data come, and which body is responsible?

German: Aus welchem Register kämen die Daten, und welche Stelle ist zuständig?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | From the statistics register at the Federal Statistical Office (§ 13 BStatG, § 1 StatRegG), not the company register under § 8b HGB; the tax authorities feed it from VAT and the Federal Employment Agency with employees, and both send monthly administrative data (§§ 1 to 3 VwDVG). § 8 (1) StatRegG already lets the offices take items from it. The Federal Statistical Office keeps the register, the statistical offices of the Länder run the survey. The register is simulated. | From the statistics register (§ 13 BStatG, § 1 StatRegG), kept by the Federal Statistical Office; the draft's “Unternehmensregister” means this, not § 8b HGB. Tax authorities feed it from VAT (turnover, sector, name, address; § 2 StatRegG), the Federal Employment Agency employees and sector (§ 3 StatRegG). § 8 (1) StatRegG already permits taking register items instead of surveying. Länder offices run the survey; the economy ministry would amend § 11 HdlDlStatG – Bundestag and Bundesrat are not listed. The register is simulated. [08, 10, 10-b, 10-c] | yes |
| German | Aus dem Statistikregister beim Statistischen Bundesamt (§ 13 BStatG, § 1 StatRegG), nicht dem Unternehmensregister nach § 8b HGB; die Finanzbehörden speisen es aus der Umsatzsteuer, die Bundesagentur für Arbeit mit den Beschäftigten, beide liefern monatlich Verwaltungsdaten (§§ 1 bis 3 VwDVG). § 8 Abs. 1 StatRegG erlaubt schon die Übernahme. Das Statistische Bundesamt führt das Register, die statistischen Ämter der Länder führen die Erhebung. Das Register ist simuliert. | Aus dem Statistikregister beim Statistischen Bundesamt (§ 13 BStatG, § 1 StatRegG), ausdrücklich nicht dem Unternehmensregister nach § 8b HGB. Gespeist von Finanzbehörden (Umsatzsteuer: Umsätze, Wirtschaftszweig, Name, Anschrift; § 2 StatRegG) und Bundesagentur für Arbeit (Beschäftigte, Wirtschaftszweig; § 3 StatRegG); beide liefern zudem monatlich Verwaltungsdaten (§§ 1–3 VwDVG). Zuständig: Statistisches Bundesamt führt das Register, Länderämter führen die Erhebung; Gesetzesänderung: Bundesministerium für Wirtschaft und Energie. § 8 Abs. 1 StatRegG erlaubt die Übernahme schon heute. Im Prototyp ist das Register simuliert. [08, 10, 10-b, 10-c] | yes |

### k9: Why does "Keep both" need a decision although it brings €0?

German: Warum braucht „Beide behalten“ eine Entscheidung, obwohl es 0 € bringt?

| Language | Expected | Given | Match |
|---|---|---|---|
| English | Because under the cabinet's key points for a reporting relief act (2 December 2026) reporting duties nobody shows to be needed are to lapse: the burden of proof lies with whoever keeps a duty, and duties without a reason are to lapse on 1 January 2028. So keeping both is a decision with a reason, here that the trade surveys also deliver what EU law asks for (§ 1 (1) no. 2 HdlDlStatG), for the department to confirm; the duty goes on the list of reporting duties kept. | Keeping is a decision too: under the cabinet's reporting-relief key points (2 December 2026), whoever keeps a duty bears the burden of proof; reporting duties without a reason are to lapse on 1 January 2028. Reasons, above all: EU or international law, the constitution, an important public interest. Here: § 1 (1) no. 2 HdlDlStatG, the trade surveys also serve EU reporting duties; the department must confirm, and the duty goes on the list of duties kept. Open: whether the production report must stay too. [11, 11-b, 12, 14] | yes |
| German | Weil nach den Eckpunkten für ein Berichtsentlastungsgesetz (Kabinett, 2. Dezember 2026) Berichtspflichten entfallen sollen, deren Erforderlichkeit niemand begründet: Die Beweislast trägt, wer eine Pflicht behalten will, und unbegründete Pflichten sollen zum 1. Januar 2028 außer Kraft treten. Beibehalten ist darum eine begründete Entscheidung, hier mit den EU-Vorgaben nach § 1 Abs. 1 Nr. 2 HdlDlStatG, vom Fachressort zu bestätigen; die Pflicht kommt in die Übersicht der beibehaltenen Berichtspflichten. | 0 € heißt: keine Entlastung, keine Umsetzungskosten. Behalten braucht aber eine Begründung: Nach den Eckpunkten für ein Berichtsentlastungsgesetz (Kabinett, 2. Dezember 2026) trägt die Beweislast, wer eine Pflicht behalten will; unbegründete Berichtspflichten sollen zum 1. Januar 2028 außer Kraft treten. Als erforderlich gelten v. a. EU- und Völkerrecht, verfassungsrechtlich Gebotenes, wichtige Gemeinwohlbelange. Hier: Handelserhebungen dienen auch EU-Vorgaben (§ 1 Abs. 1 Nr. 2 HdlDlStatG), vom Fachressort zu bestätigen; die Pflicht kommt in die Übersicht beibehaltener Berichtspflichten. Offen: ob auch die Produktionsmeldung bleiben muss. [11, 11-b, 14] | yes |

### After the second round

Both readers matched every question in both languages and read the 203 as candidates to check, not cuts. Their notes led to these changes, none to a figure:

- After an approval the dossier said the merge cuts "1 of the 107 the target asks for", which read as progress against the official target. It says "1 of the 107 (a third of 320)", as the key figure's note does.
- The merge's example was a wholesaler. For wholesale, § 15 HdlDlStatG has the Federal Statistical Office collect the trade report, while the production report goes to the Länder offices, so one form instead of two didn't hold. The example is a retailer.
- The merge's rulebook line adds that § 6 HdlDlStatG would have to take in production among its items, to check: today it lists turnover, persons employed and the sector.
- The register's actors name the Bundestag and the Bundesrat, which pass the change in law.
- The ladder's English line on ordinances says an act "authorises" one. Vici's writing check now reads every note, rule and type on the ladder, which it missed before.

CI's Chromium then set German text a little wider than the Chrome the screenshots came from. At 1920 × 1080 step 3's funnel and the line on the Auskunftspflicht each took one more line, and at 1280 × 720 one line of the German talk track did. From 1700 px the funnel is a size smaller, the German line says the radar counts the Auskunftspflicht "als Berichtspflicht", and the talk track says „Eine Überschneidung wird geprüft: Vier von fünf Kriterien sind offen.“ No fact or figure changed.

### What the readers still found confusing

These touch a euro amount, the target base or what a key figure counts, so none changed without the owner; what the owner decided follows the list.

- After Approve merge the relief at stake shows €1.51m → €0; after Keep both it stays at up to €1.51m, with the note "both kept, nothing saved". Both readers found this the wrong way round. The tile counts what no decision has taken yet; whether a kept cluster still counts as at stake changes what the key figure counts.
- The production survey's 22,217 sites cap both options. The register lookup replaces the trade report whether or not a business also files B, so its base could be the trade survey's about 41,300 units. The German reader also counted 8 monthly items in § 2 ProdGewStatG, where the derivation reads 5 for B.
- Approving the merge counts 1 of the 107. Limited as the check note advises, § 9 (1) ProdGewStatG would still bind every other production site; whether such a partial cut counts toward the target is open.
- A reporting duty sends information of its own accord, yet answering a survey when asked counts as one, and the replayed run files 31 of the 48 duties that name the Auskunftspflicht as information duties. If all 48 counted as reporting duties, the base would be up to 353 and a third of it 118.
- All 4 evaluation duties, whose sentences say "dem Bundestag berichten", are filed for businesses, and the cluster "Trade regulation code and Security services" links 16 duties on company data alone (confidence 0.23). Both are the replayed run's readings, which the cluster panel says are partly wrong.
- Step 2 names the Länder offices as the trade report's recipient; for wholesale § 15 HdlDlStatG names the Federal Statistical Office. Who receives a joint report would be for legal drafting.
- Round 1 noted that a person can approve with four of five criteria open, and the bar gave Approve merge the primary style.

### What the owner decided

On 7 December 2026, after the cold read:

- The decision weighs the options the same. At step 5 they are a group of Vici's hexagon radios with none chosen, and the bar holds one button, Record the decision, which takes the name of the option chosen. Pressed with nothing chosen, it says so and takes the focus to the options.
- After Keep both the relief at stake reads €0, the old value struck through, noted "kept with a reason".
- The figures stay as 1.0.0 computes them: the register lookup's base, the production report's items and the base of 320 are for a release 2.4.
- Whether a partial cut counts toward the target stays open.

## Partner review

Of 3.0.0, the rebuild on Vici 2.0, in December 2026, round 4 of 4 (the rounds are in history/REVIEW-2.0.md). As Vici's prototype brief describes it: at 1280 × 720, cold, walking the talk track as written, in English and German.

Verdict: ready

One Thing: An AI agent reads 31 real German laws and finds 203 of 745 duties whose items overlap; for one cluster, merging the trade and production reports saves businesses up to €1.51m a year, and the cut counts only after a person approves it (Reporting duties cut 0 → 1 of 107).

Keeps its promise: yes. Every step of the talk track works as the guide says in both languages, each figure's evidence is one click away, and what is simulated or assumed says so.

### Cut list

- None. Every step moves the story.

### Fix list

- None. The three earlier rounds' fixes are in history/REVIEW-2.0.md.

### Keep list

- The byline, in the foot at every size.
- The talk track, five steps of a minute each, matching the page in English and German.
- The three key figures top right: Overlaps 203 of 745; Relief at stake up to €1.51m; Reporting duties cut 0 → 1 of 107.
- The derivation of the €1.51m, Compare and check with its five criteria, the dossier's "To check" note, and "Nothing is sent."
- The bar's one button that names where it leads, and the hint when the decision is recorded with nothing chosen.

## Partner review of 2.2.0

Of 2.2.0, on 27 November 2026. As Vici's prototype brief describes it: at 1280 × 720, cold, as someone who has to present it tomorrow.

Verdict: ready

One Thing: An agent finds two monthly reports that ask the same businesses for the same 4 items, and merging them saves businesses up to €1.51m a year (the key figure Relief at stake a year), which only a person can approve.

Keeps its promise: yes. The line under the header says the page finds where two laws ask businesses for the same items and prices the relief, with real law texts, a replayed run and assumed case numbers; each is labelled where it is used, and every figure opens where it comes from.

Walk-through, as someone who knows none of these laws:

- The target: the target in words and the 31 laws by name; the three key figures already say what is at stake.
- It reads: the laws fill in with their duties; "745 duties" opens every duty with its sentence, the priced pair first.
- Asked twice: the duty in each law, the 4 items asked in both, and who carries the duty and how many; Compare answers first that the same businesses are assumed.
- It prices: three options; each euro opens its derivation, with what is assumed above the arithmetic.
- You decide: Approve merge moves two key figures and writes a draft that nothing sends.

The key figures move once, at the decision, after four presses of the bar's button; every step before it moves the story. Timed: the agent runs 9.2 s, 4.1 s and 5.1 s between the stops, so with the talk track and the three panels it opens, the run takes about five minutes. Screens nobody demos: the boot screen, the dark theme, a phone at 375 px, the register and keep decisions, and a list with a filter pressed, each covered by the test suites; a list that fails to load says so and asks for a reload.

### Cut list

- A fourth key figure for the businesses filing both: the number lives in the relief's note and in the line at steps 3 to 5, so the header keeps three figures.
- Law names that showed only on hover: every law is named in words, its short title beside the name where there is room.
- "The same sentence in two laws" as the proof of the overlap: it was the stock clause of most statistics acts. The 4 items asked in both carry the overlap.
- "Run R1" on the screens, and notes that stood after the last card of a list.

### Fix list

All fixed in this release; nothing is deferred.

1. In German the derivation's first screen ended before the wage, the material and the 12 minutes. It now opens with the formula, what is assumed and the arithmetic.
2. The comparison's answer sat below its quotes. What the law shows and the agent's reading come first.
3. The list of duties opened with a misread sentence and kept its note on wrong readings after 745 cards. The priced pair comes first, under the note.
4. "Up to" left the merge at the decision, and the register's relief, which rests on the same cap, never had it. Both read "up to" wherever they appear.
5. After an approval the relief tile said "merge approved" under €0, which read like a loss. It says what was approved.
6. A panel kept the last list's scroll, and from step 3 the ladder opened above the current rungs. Panels open at the top, or at the row their count is about.
7. The A and B marks were dark on lilac (2.9:1). They take the lilac's own text colour, and the contrast suite now measures text hidden from screen readers too.
8. Smaller ones: confidence explained; the register's rounding explained; the merge's reason says "the same items"; the list filters take one row per group; the agent's tag and a phone's step names are at least 11 px; the selected law carries aria-current; the legend says the agent picks A and B; the report count says it counts both reports.

### Keep list

- The byline, the How it works guide with its talk track, and the three key figures, answering first.
- Real law texts, quoted word for word with an English line, labelled as consolidated and not the official version.
- Every count opens what it counts, and the ladder from law to decision.
- The derivation's arithmetic to the cent, and "up to" wherever the businesses are capped.
- Only a person approves, and nothing is sent.

Open for the owner, raised by the design critique and kept as they are in this release:

- The decision bar gives Approve merge the primary style and the attention ring. Three equal buttons might show oversight better; the talk track clicks Approve merge, and Vici's bar holds one primary action.
- A room mode with larger text for projectors: the panels' lists are 11 to 13 px at 1280 × 720.
- Whether the key figures should fill in as the agent works, a reveal, rather than answer first.

## Design reviews of 2.2.0

### Steve Jobs review

Verdict: ready, 7 of 7 rows of the quick diagnostic after the fixes above. The One Thing is the partner review's. The value is on the first screen. Readers who saw only screens experienced it cold, on the size it is shown at. This cycle cut a key figure, hover-only names and a false proof. The unseen states (loading, failure, dark, phone) are designed and tested.

### Usability heuristics

Every finding of severity 3 or 4 is fixed; what stays open is cosmetic.

| Finding | Heuristic | Severity | Status |
|---|---|---|---|
| The derivation's arithmetic and the 12 minutes below the fold, in German without the wage | Recognition rather than recall | 3 | Fixed |
| The comparison's answer below its quotes | Visibility of system status | 3 | Fixed |
| The list of duties opening with a misread sentence, its note after the last card | Help users recognise errors | 2 | Fixed |
| "Up to" missing at the decision and on the register | Match with the real world | 2 | Fixed |
| €0 after approval reading as a loss | Match with the real world | 2 | Fixed: the note says what was approved; severity 1 remains |
| A panel keeping the last list's scroll | Consistency and standards | 2 | Fixed |
| "Run R1" and an unexplained confidence | Match with the real world | 2 | Fixed |
| €1.85m − €0.39m shown as €1.45m | Help users recognise errors | 1 | Fixed |
| Key figures answering at step 1 | Visibility of system status | 1 | Open, by Vici's rule |
| Sites and businesses for the same cap in German | Consistency and standards | 1 | Open, precise as it is |

### Impeccable critique

Method: two separate agents, one reviewing the design from the screenshots and the source, one running Impeccable's detector on the page and the served steps. On the round 2 screens the design review scored 28 of 40 on Nielsen's heuristics and found the page authored for its subject. Its priority issues:

- The decision weighting the agent's pick: open for the owner, above.
- Text too small for a room: open for the owner, above.
- Step 3 leading with its weakest proof: fixed, the duty in each law.
- The ending's big number being zero: the note fixed, the tile kept.
- The filter block: fixed, one row per group.

The detector's 32 findings in the page's markup came mostly from Vici's own stylesheet: its hexagon clip paths, table wrappers and the guide's line height. Its findings on the served steps that held were the A and B marks' contrast, the agent's tag at 10.3 px and a phone's step names; all three are fixed. The ask bar's side stripe and the card inside a card at step 3 stay, as 2.1.0 has them.

Questions skipped: part of a build run; the fixes are in this release.

## After the 2.2.0 reviews

CI's Chromium sets German text a little wider than the Chrome the reviews used, and at 1280 × 720 the law map and the story then ran over. These changes made the room. No fact or figure changed:

- The line that says who carries the duty is shorter: "Who: up to 22,217 sites, as many as the production survey asks; that all of them file both is assumed. Together up to 0.53 million reports a year." The German line names the Betriebe of the production survey in the same way.
- The relief tile's German note reads "Annahme: 22.217 melden doppelt", and three items of the legend are shorter.
- At laptop sizes the law rows sit edge to edge, the line beside the map's heading is a size smaller, and the three decision buttons share one row, the first without its check.
- The German guide's How it works lead lost its last sentence; its talk track still says that every count opens what it counts.

Impeccable's detector, run again on steps 3 to 5 at 1280 × 720 in English and German, finds five items on each: the contrast it measures on two of Vici's hexagon step markers, the ask bar's side stripe, Vici's typeface and Vici's paper colour. None comes from these changes, and the contrast suite still passes every visible text.

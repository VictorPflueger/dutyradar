# Duty Radar (Pflichten-Radar)

An AI agent reads 31 laws, finds duties whose items overlap and prices the relief with the federal compliance-cost method. An overlap is a candidate to check, not a cut: a person approves every cut. Five steps, five minutes, in English and German. Version 2.3.0.

Live: <https://victorpflueger.github.io/dutyradar/>. EN | DE in the header, or `?lang=de`.

Built by Victor Pflüger: [LinkedIn](https://www.linkedin.com/in/victorpflueger), [website](https://victorpflueger.github.io/VIP/index.html).

## The case

The federal and state governments agreed on 4 December 2025 to cut reporting and information duties on businesses by at least a third; the federal ministry's PflichtenLichten names a third fewer reporting duties and half the documentation duties. Where do you start? Duty Radar shows an agent that reads the law, finds 745 duties, spots two monthly reports asking the same 4 items, prices three options and hands the decision to a person. Merging the two reports saves businesses up to €1.51m a year and cuts 1 of the 107 reporting duties the target asks for in these laws. "Up to", because the law doesn't say how many businesses file both reports: public counts cap them at 22,217.

## What 2.3.0 adds

A domain expert who sees only the screens should know what each term means, that an overlap is not a cut, and what each option would change.

- The terms. Over the law map a chain of counts: 31 laws (19 acts, 12 ordinances) › 778 sections › 4,904 sentences › 745 duties › 6 duty types; each count opens its rung on the ladder. The ladder defines act and ordinance and tabulates the six duty types: what a business does, the law's words, the counts at businesses and administration, the target. "Reporting duty" (Berichtspflicht) is the type the target cuts, the statistics acts' duty to answer surveys included. Both guides take their definitions from the ladder.
- The target. Step 1 quotes both official targets with their sources and says what the radar counts: 320 reporting duties, the administration's 43 included; a third is 107.
- Overlaps, not cuts. The first key figure reads Overlaps, 203 of 745, "to check, not to cut". Step 3 shows a funnel: 745 duties › 203 with overlapping items (48 clusters) › 100 share more than master data (32 clusters) › 2 priced (1 cluster) › cut only after approval. The list of clusters states the five rules and shows every duty with all its items, the shared ones marked. Step 3 says why the demo prices this pair; the other 47 are not priced.
- Compare and check. Before a cut, five criteria, each shown, assumed or open: the same businesses, the same survey unit, the same items defined alike, no binding rule, a person's approval. One line at the options sums them up.
- The options. Each names its rulebook or register and who would act; its panel starts with what happens, an example, the duties, the actors and what is open, then the figure's derivation. Keeping both brings €0 and no cost to implement but needs a reason. At the decision the three weigh the same, and one button records the choice. A note says what to check: the merge's draft repeals § 9 (1) ProdGewStatG in full; the register meant is the statistics register.
- The steps are nouns: Target · Reading · Matching · Pricing · Decision. The law list's column heads no longer touch; the page also fits 1536 × 864 and 1440 × 900.

## How to show it

The page opens with How it works, Vici's guide; its last chapter is the talk track, five steps of a minute each. Wherever the page waits, a bar under the story says "Your turn" and holds the one button that runs the agent to the next step.

| Step | The screen | What to open |
|---|---|---|
| 1 Target | The official targets and what the radar counts; 31 laws, none read yet | The chain of terms over the map; the three key figures |
| 2 Reading | The laws fill in with their duties; one duty with its sentence and section | "745 duties": every duty with its sentence |
| 3 Matching | The funnel; one cluster of 48, duty A and duty B, why this one, the items asked in both | "Compare and check": the criteria, then the law's text |
| 4 Pricing | Three options, each with its rulebook or register and who acts | An option's amount: what happens, then where the figure comes from |
| 5 Decision | Three options of equal weight; the one button records the choice | The dossier entry and the key figures that move |

[DEMO_SCRIPT.md](DEMO_SCRIPT.md) has the talk track in both languages and short answers to the questions a first look raises.

## The three key figures

They sit top right and answer first; only the decision moves them. Each opens what it counts, and the guide explains each in a row of its own.

| Key figure | What it tells the customer | In this run |
|---|---|---|
| Overlaps | How many duties overlap another's items: candidates to check, not cuts | 203 of 745 duties in 31 laws sit in 48 clusters |
| Relief at stake a year | Up to what the merge saves businesses, by the federal compliance-cost method, until a person decides; then €0 | Merge up to €1.51m; register lookup up to €1.45m net (businesses save €1.85m, the administration spends €0.39m, plus €250,000 once); keep €0 |
| Reporting duties cut | How far that gets toward the target | A third of 320 is 107; one approval cuts 1 |

## What is real, counted, assumed or simulated

| Real | Counted | Assumed | Simulated |
|---|---|---|---|
| The 31 laws and their § citations, as gesetze-im-internet.de published them on 19 November 2026 (consolidated texts, not the official version); the federal compliance-cost method and its tables (Destatis guide, February 2026): €38.60 an hour for businesses, €44.40 for the federal administration, 10 min a report | At most 22,217 businesses can file both reports (public counts for 2025) | That all of them do; €0.50 material a report; 2 min a register lookup; €250,000 to connect the register | The agent's run, a replay of release 1.0.0's run R1 in which no model is called, with the cluster chosen for this demo; the statistics register |

## Where the figures come from

Release 1.0.0 was the full lab: 16 agent tools, deterministic engines, three runs, a live mode against a model API. Version 2.0.0 kept the lab's results and dropped the lab. `tools/build-story.mjs` replays run R1 headless with 1.0.0's own engines, caps the businesses at the public counts with 1.0.0's own assumption editor, and writes `data/story.js` and `data/inventory.js`; the page shows those figures and computes none. `node tools/build-story.mjs --check` proves both files are what the engines compute, and `tests/derivation.mjs` recomputes every euro from the method's inputs.

The lab stays in the history at commit `7377619`: <https://github.com/VictorPflueger/dutyradar/tree/7377619>.

## Run it

Static files, no build step, no dependency. Browsers don't run the page's modules from a file, so serve the folder:

```sh
python -m http.server 8000     # then open http://localhost:8000
```

Address options: `?lang=de` German, `?guide=0` without the guide, `?guide=present` straight to the talk track, `?step=prices` one step, `?speed=4` a faster agent for rehearsals.

## Tests

`node tests/run-all.mjs` runs every suite, the showcase in Chromium included. [tests/README.md](tests/README.md) has the setup; GitHub Actions runs them on every push.

## Files

| Path | What it holds |
|---|---|
| `index.html` | The page and both guides, English and German |
| `js/` | Ten modules: start-up and controls (`main.js`), drawing (`view.js`), the panel (`panel.js`), the lists (`lists.js`), the steps' words and figures (`story.js`), the panels' words (`explain.js`), the fixed words and the glossary (`copy.js`), number formats (`format.js`), the language before start-up (`lang.js`), the theme (`theme.js`) |
| `css/app.css` | The page around Vici |
| `data/story.js`, `data/inventory.js` | The figures, and every duty, discarded sentence and cluster, generated from release 1.0.0 |
| `vici/` | Vici, Victor's design system, unchanged at the commit `vici/README.md` names |
| `tools/build-story.mjs` | Builds and checks both data files |
| `tests/` | The suites |
| [DEMO_SCRIPT.md](DEMO_SCRIPT.md), [DESIGN.md](DESIGN.md), [DATA_SOURCES.md](DATA_SOURCES.md), [REVIEW.md](REVIEW.md) | The presenter's guide, the design notes, the sources, the reviews |

Prototype, not an official federal government service. No licence file yet: all rights reserved.

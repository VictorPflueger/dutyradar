# Reviews of the 3.0.0 rebuild

The rebuild of Duty Radar on Vici 2.0 (ViciDesign `bc5a0e6`) went through the review lenses the project instructions name, in December 2026. Each ran as a separate reviewer on the screenshots in `history/shots/`, the running page and the code, without changing files. This file records what each found and what was done with it. "Declined" names the reason.

## Partner review, round 1: not ready

Six fixes:

1. After an approval the relief tile read €0 in the change mark, the same as Keep both. The tile counts relief still at stake, so €0 after any decision stays (the case's 2.3.0 owner's choice); the approved tile now takes the success colour with a tick before its note, "up to €1.51m approved", as 2.3.0's tile did. Fixed.
2. "Reporting duties cut" opened the 320 reporting duties with nothing on what was cut. The list now starts with a note: none cut yet, the one the approval cut, or none when both are kept. Fixed.
3. The guide's relief row stopped at €1.85m for one report. It now gives the chain: each €1.85m, both €3.70m, merged €2.19m, so €1.51m. Fixed.
4. "Record the decision" with nothing chosen said so only to screen readers. The bar now says "Choose one of the three options above first." in the warning colour, and focus moves to the options. Fixed.
5. At 1280 × 720 the law map's legend and source line sit below the 31 laws inside the exhibit. The laws fit; rows can't shrink further (they are already under 24 px). A shadow at an exhibit's foot now shows more below, CSS only; the legend's words were shortened and the byline and bar made tighter. Fixed as far as the screen allows; accepted in later rounds.
6. "none shown" read as "not displayed": now "none proven", here and in the panel's status. Fixed.

Cut list, declined: the agent's line about the fact checker blocking a 10-day deadline. It is the replayed 1.0.0 run's own line and the case's proof of the fact check.

## Partner review, round 2: not ready

One fix, made: the guide's first chapter priced the case at €3.70m, the two reports' cost. The Priced row now ends "merging them saves up to €1.51m". The German guide's second chapter was shortened to fit 1280 × 720 again.

## Partner review, round 3: not ready

One fix, made: the talk track's step 2 said to open "745 duties", the chain's count, which opens the ladder. It now says to open the story's "745", which opens every duty with its sentence, in the guide (English and German), DEMO_SCRIPT.md and the README. Also done from its minor list: "one of the 48 clusters" in place of "one cluster of 48"; the demo script says keys 1 to 5 work unless a button has the focus.

## Partner review, round 4: ready

Verdict "ready", fix list empty, recorded in REVIEW.md. Minor, not done: "0.53 million" without "reports" in the guide's Priced row; businesses and sites mixed in a few lines (1.0.0's wording); the reporting duties panel keeps the title of the full list; three laws with 0 duties; the closing line of DEMO_SCRIPT.md not in the guide; a panel covers Next until Esc.

## Code review (code-review skill, medium, with the Karpathy lens)

No bug in the replay: `goTo` always stops it, and reduced motion skips it. Fixed: the page opens light again when nothing is stored (`data-vc-theme-default="light"`, as 2.3.0's own theme script did); the success tone of the approved relief is back; a stale comment about the relation sentence; the docs test's message. Declined: hiding the relation sentence after step 1 (Vici's panel check asks for it on every screen with two panels); the mark redrawn on a language switch and the attention pulse replayed on a switch (cosmetic, and the line budget of `tests/lean.mjs` is spent).

## Accessibility review (design:accessibility-review, WCAG 2.2 AA)

Contrast of every visible text, both themes, passes; reduced motion has no replay. Fixed: while a panel is open the story and the bar are inert, so focus never lands under it (2.4.11); in a window under 500 px high the band scrolls away and the bar leaves room for the focus (2.4.11, 1.4.10); under 360 px the band's actions wrap, so the German band fits 320 px (1.4.10); the decision's error is visible (3.3.1); Esc on the guide that opened at start hands focus to the step's move (2.4.3); focus on something a step change removed falls back to the story (2.4.3); keys 1 to 5 act only when no control has the focus (2.1.4); a space between an exhibit's number and caption; the law map's topic names are h2, so no heading level is skipped. Open: 24 px law rows (2.5.8). 31 rows at 24 px don't fit two columns at 1280 × 720, and 2.3.0's rows were as small; every law also opens from the list behind the "31 laws" count, but that list's targets were not measured, so the criterion's equivalent-control exception is not claimed. Listed in the pull request. Minor, not done: law rows' spoken names, the SIMULATION tag as a focus stop, topic sections as regions, "opens in a new tab" on a few links. For Vici: `vc-attention`'s outline looks like a focus ring.

## Usability heuristics and Refactoring UI (ux-design skills)

Heuristics 7 of 10, Refactoring UI 6 of 10. Fixed: the decision's visible hint; the approved tile's tone; on a phone the bar again says what the page waits for, in a short line above Back and the action. Declined: changing a recorded decision (2.3.0's flow: Start again or Back); a claim larger than the key figures at 1280 × 720 (the height goes to the law map); a 16 px root at 1280 (the five steps must fit the screen; tested by the layout suite); fewer tints on the decided screen (each tint is the case's colour code in DESIGN.md); spacing snapped to Vici's 4 px scale (a refactor without a visible defect).

## Unslop

Light at most: no gradients as decoration, glows, emoji, hype words or looping motion. Declined: the brand icon `radar` (the page icon must be the card's icon, filter); the underlined "€0" of Keep both (a count that opens its derivation); the spacing scale (as above).

## Impeccable audit and critique

Audit 17 of 20, critique about 32 of 40. Fixed: the skipped heading level; the decision's hint on a phone; the key figures' rule on a phone; the approved tile. Open: the 24 px rows (above); the option's amount as a second target (it opens the derivation, as in 2.3.0); the empty column heads on Target (they name what Reading fills in).

## Cold look (ux-design:steve-jobs-design-review)

6 of 10 before the fixes: content under the bar at 1280 × 720 (the exhibits scroll, now with a cue), the phone's decision without a hint and without "Done" (both back), the €0 tile (success tone). Declined: folding the byline away below 800 px (Vici's byline ends every page); the footer's disclaimer beside SIMULATION (the footer names what is real and what is assumed).

## Design audit (genjutsu:design-audit)

Not available in this session: the genjutsu skills listed were bunshin, cast and paint. Impeccable's audit stands in for it.

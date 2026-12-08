# Gates: Duty Radar 3.0.0, rebuilt on Vici 2.0

OWNS: **

Scope: Duty Radar rebuilt as a Vici 2.0 exhibit at ViciDesign bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235, with its case (data, engine figures, derivations, decisions), both languages and its own suites unchanged in what they prove, merged into main and live at https://victorpflueger.github.io/dutyradar/.

Every check runs from the repository root with ViciDesign at the pin in ../ViciDesign, release 1.0.0 of this repository in ../dutyradar-1.0.0 (git worktree add ../dutyradar-1.0.0 7377619) and Playwright on NODE_PATH. Run: node <unlazy>/scripts/gate-check.mjs --jobs 1 --reverify history/GATES.md

- [ ] G1: vici/ holds the pinned commit's dist/ and assets/ byte for byte, and ../ViciDesign is at the pin
  CHECK: node history/gates.mjs vici
  EXPECT: GATE vici OK
  EVIDENCE: pending

- [ ] G2: the workflow checks out ViciDesign at the pin and at no other commit
  CHECK: node history/gates.mjs ci-pin
  EXPECT: GATE ci-pin OK
  EVIDENCE: pending

- [ ] G3: Vici's check-page.mjs prints PAGE OK on every HTML file (no 1.x name, guide, byline, writing, AI notice, exhibits, counts, short forms, panels, no auto-advance, storage with js/lang.js the one file allowed, policy)
  CHECK: node history/gates.mjs page
  EXPECT: GATE page OK
  EVIDENCE: pending

- [ ] G4: Vici's guide browser test passes on the served page
  CHECK: node history/gates.mjs guide
  EXPECT: GATE guide OK
  EVIDENCE: pending

- [ ] G5: nothing moves on by itself: at each of the five steps and after a decision, in English and German, 30 s without input leave the step, aria-current, the claim and the key figures unchanged and show no countdown; a planted timer that presses Next is caught first
  CHECK: node history/gates.mjs idle
  EXPECT: GATE idle OK
  EVIDENCE: pending

- [ ] G6: the exhibit layout at 1280 x 720 on every step in both languages and themes: band with the filter icon, SIMULATION tag, vc-stepper with aria-current=step, How it works and the theme toggle; h1.vc-claim with one mark; three data-vc-kpi in a vc-figures row at the top right; numbered vc-exhibit figures with a source line and one point at most; the vc-turn bar in view; the byline in vc-screen__foot in view
  CHECK: node history/gates.mjs exhibit
  EXPECT: GATE exhibit OK
  EVIDENCE: pending

- [ ] G7: each decision moves a key figure through Vici.figure (the highlighter on the figure it changed), in both languages
  CHECK: node history/gates.mjs figures-move
  EXPECT: GATE figures-move OK
  EVIDENCE: pending

- [ ] G8: the case is unchanged: data files byte for byte, the engine's facts, and the key figures at every step and after every decision with the decision's outcome, in both languages, equal history/case-before.json taken on the base commit
  CHECK: node history/gates.mjs case
  EXPECT: GATE case OK
  EVIDENCE: pending

- [ ] G9: Vici's pure checks hold on every rendered screen (five steps, three decisions, both languages): exhibits, counts, short forms with the glossary, panels, provisional values, writing, record ids; storedKeyProblems after a full run leaves only vc-theme, dr.lang and vc-guide; a planted key and a planted id are caught
  CHECK: node history/gates.mjs run-checks
  EXPECT: GATE run-checks OK
  EVIDENCE: pending

- [ ] G10: the prototype's own suites all pass with Vici and release 1.0.0 required
  CHECK: node history/gates.mjs suites
  EXPECT: GATE suites OK
  EVIDENCE: pending

- [ ] G11: no test file or suite of the base commit is deleted, no case skipped, no skip or only added
  CHECK: node history/gates.mjs tests-kept
  EXPECT: GATE tests-kept OK
  EVIDENCE: pending

- [ ] G12: the page icon is the card's icon, filter, in the band, the loading screen and the favicon, drawn from Vici 2.0's sprite
  CHECK: node history/gates.mjs icon
  EXPECT: GATE icon OK
  EVIDENCE: pending

- [ ] G13: README, DESIGN.md, DEMO_SCRIPT.md and the page name version 3.0.0 and describe the 2.0 screen (no Play, no Pause)
  CHECK: node history/gates.mjs docs
  EXPECT: GATE docs OK
  EVIDENCE: pending

- [ ] G14: screenshots at 1920 x 1080, 1280 x 720 and 375 px, light and dark, English and German, are in history/shots/
  CHECK: node history/gates.mjs shots
  EXPECT: GATE shots OK
  EVIDENCE: pending

- [ ] G15: the review skills of the project instructions ran on the screenshots and code, and every finding is fixed or answered in history/REVIEW-2.0.md
  EVIDENCE: history/REVIEW-2.0.md records the code review, design:accessibility-review (WCAG 2.2 AA), ux-design:ux-heuristics with refactoring-ui, unslop, impeccable audit and critique, and ux-design:steve-jobs-design-review, each with its findings marked fixed or declined with a reason; genjutsu:design-audit was not loadable in this session (recorded there). One accessibility item stays open: the law rows on the map are 17 px high, under the 24 px target of WCAG 2.5.8; listed in the pull request.

- [ ] G16: the partner review in history/REVIEW-2.0.md says ready, with the One Thing, an empty fix list, and the byline, talk track and key figures on the keep list
  EVIDENCE: round 4 of the partner review (history/REVIEW-2.0.md, REVIEW.md "## Partner review") reads Verdict: ready, One Thing stated, Fix: None, Keep lists the byline, the talk track and the key figures; node tests/review.mjs partner prints PARTNER REVIEW READY.

- [ ] G17: every CI check on the pull request's head is green
  EVIDENCE: pending

- [ ] G18: merged by hand into main; GitHub Pages serves 3.0.0 at the live address
  EVIDENCE: pending

- [ ] G19: the pull request lists what changed, the gate result, the skills used and what they found, For Vici and For the website, with the screenshots
  EVIDENCE: pending

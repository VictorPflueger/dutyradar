# Gates: Duty Radar 3.0.0, rebuilt on Vici 2.0

OWNS: **

Scope: Duty Radar rebuilt as a Vici 2.0 exhibit at ViciDesign bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235, with its case (data, engine figures, derivations, decisions), both languages and its own suites unchanged in what they prove, merged into main and live at https://victorpflueger.github.io/dutyradar/.

Every check runs with ViciDesign at the pin in ../ViciDesign, release 1.0.0 of this repository in ../dutyradar-1.0.0 (git worktree add ../dutyradar-1.0.0 7377619) and Playwright on NODE_PATH. Each CHECK runs in history/, beside this ledger. Run: node <unlazy>/scripts/gate-check.mjs --jobs 1 --reverify history/GATES.md

- [x] G1: vici/ holds the pinned commit's dist/ and assets/ byte for byte, and ../ViciDesign is at the pin
  CHECK: node gates.mjs vici
  EXPECT: GATE vici OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=06e2b4c7d0c7472b0a464592222ceea40890028d63474857b20069674c2b7b17; exit=0; EXPECT=matched; output-sha256=c9b33e172cbff3154820a770f427c9e7c0d7840edf01e90384357a56f59cf3eb; output-bytes=13; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G2: the workflow checks out ViciDesign at the pin and at no other commit
  CHECK: node gates.mjs ci-pin
  EXPECT: GATE ci-pin OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=62d50cc8c2b8d0355a45e60174ddd98c8666b0e9cf571b82f3c5de0e68d5bbdb; exit=0; EXPECT=matched; output-sha256=46b54321165469228c458e1bbe941a3e05f09731ce3dc5d01c5f1c222418cc5f; output-bytes=15; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G3: Vici's check-page.mjs prints PAGE OK on every HTML file (no 1.x name, guide, byline, writing, AI notice, exhibits, counts, short forms, panels, no auto-advance, storage with js/lang.js the one file allowed, policy)
  CHECK: node gates.mjs page
  EXPECT: GATE page OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e0955a31fb072cd95e5e2dd0139c2b80b6dad347242f4adefa495a37b36a33f1; exit=0; EXPECT=matched; output-sha256=803dec69d3dd549c698b9b777068c1f585e3540e45f8d3052f01d179082c9b5a; output-bytes=13; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G4: Vici's guide browser test passes on the served page
  CHECK: node gates.mjs guide
  EXPECT: GATE guide OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=c62fe6b512fdd76e1a484216334372381325d65807ac82cf3e11000f1f678945; exit=0; EXPECT=matched; output-sha256=d40023f1a1a2b1137a68eebb5ceb342671784bf6781932f5ff085ff94dd18aed; output-bytes=14; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G5: nothing moves on by itself: at each of the five steps and after a decision, in English and German, 30 s without input leave the step, aria-current, the claim and the key figures unchanged and show no countdown; a planted timer that presses Next is caught first
  CHECK: node gates.mjs idle
  EXPECT: GATE idle OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=265b7383ae79bd0d7efe8bf492f064f6a06eb2a45d867297a79faef5efd2e1c9; exit=0; EXPECT=matched; output-sha256=fa7315fa219ce85f39e440d025ba6bec604afe4d056891736869ca3246ff9e39; output-bytes=141; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G6: the exhibit layout at 1280 x 720 on every step in both languages and themes: band with the filter icon, SIMULATION tag, vc-stepper with aria-current=step, How it works and the theme toggle; h1.vc-claim with one mark; three data-vc-kpi in a vc-figures row at the top right; numbered vc-exhibit figures with a source line and one point at most; the vc-turn bar in view; the byline in vc-screen__foot in view
  CHECK: node gates.mjs exhibit
  EXPECT: GATE exhibit OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=7609b03a4b6496604d3d0f0df1b03e218d7881b469ec17116bc382eae9e3e7b4; exit=0; EXPECT=matched; output-sha256=889b4b49a198c13f4fab1c3904226b118344bf90e881d187eb06fe7ba1dd127d; output-bytes=112; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G7: each decision moves a key figure through Vici.figure (the highlighter on the figure it changed), in both languages
  CHECK: node gates.mjs figures-move
  EXPECT: GATE figures-move OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=512b3801f545c8748bdfb2bd7827f1d5d3bd8ab68dffdfe7af8e00585d397f0b; exit=0; EXPECT=matched; output-sha256=cf8b0247b1f49d2a4d5dc25bfd87a550229fed389c6eafcb4c25665b0b7565ca; output-bytes=21; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G8: the case is unchanged: data files byte for byte, the engine's facts, and the key figures at every step and after every decision with the decision's outcome, in both languages, equal history/case-before.json taken on the base commit
  CHECK: node gates.mjs case
  EXPECT: GATE case OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=b6ba714a77ed54b52ac6e9708f483b878b34a022cfe45546571649f43f57d9ff; exit=0; EXPECT=matched; output-sha256=61f72c84c7048ef52d9678701cb938dd14d98a487cd83e367041914c4eae9c3d; output-bytes=119; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G9: Vici's pure checks hold on every rendered screen (five steps, three decisions, both languages): exhibits, counts, short forms with the glossary, panels, provisional values, writing, record ids; storedKeyProblems after a full run leaves only vc-theme, dr.lang and vc-guide; a planted key and a planted id are caught
  CHECK: node gates.mjs run-checks
  EXPECT: GATE run-checks OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=252af0646ff840c355dbf044532cbab3e8ca2dbb1433e61bae6fdf037447b54d; exit=0; EXPECT=matched; output-sha256=41b7939877d71a96809e995747e61176513bbf2e85fc4cd39985653b40042934; output-bytes=239; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G10: the prototype's own suites all pass with Vici and release 1.0.0 required
  CHECK: node gates.mjs suites
  EXPECT: GATE suites OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=458c36f69e07f073f45ef27fce294406a90bced247c43fed3d78b1f12a3264b7; exit=0; EXPECT=matched; output-sha256=4ae7ef6ae1b598d1871fdfbf24dda698a8349a4577beaed78e9921c4c0da1d1f; output-bytes=15; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G11: no test file or suite of the base commit is deleted, no case skipped, no skip or only added
  CHECK: node gates.mjs tests-kept
  EXPECT: GATE tests-kept OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=55f131fe38ed576776bd09a998d8510af400da88e1df6cce26aa4a73f59fde1a; exit=0; EXPECT=matched; output-sha256=337fc5611c9a4fb3531626c1def6a3c86271e58d4fe29be3b64d3e538138b4e7; output-bytes=19; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G12: the page icon is the card's icon, filter, in the band, the loading screen and the favicon, drawn from Vici 2.0's sprite
  CHECK: node gates.mjs icon
  EXPECT: GATE icon OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=63423ebbeb62676d575893471e9198167f8f0d257f57e918688fe1037d9cf4ee; exit=0; EXPECT=matched; output-sha256=452dac7f70410a6449fc6803273ee574aad0ac94a694a9e70f5c2cdc88d650ee; output-bytes=13; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G13: README, DESIGN.md, DEMO_SCRIPT.md and the page name version 3.0.0 and describe the 2.0 screen (no Play, no Pause)
  CHECK: node gates.mjs docs
  EXPECT: GATE docs OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=94eb416eb78795b15e5fc01ee887afd511e66c35b667c3785017da8adf869580; exit=0; EXPECT=matched; output-sha256=10ad460ed42e4b8e72e2f3e617c3d605f1ef2f2192914b9b6ed0af061a887874; output-bytes=13; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G14: screenshots at 1920 x 1080, 1280 x 720 and 375 px, light and dark, English and German, are in history/shots/
  CHECK: node gates.mjs shots
  EXPECT: GATE shots OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=75ffc1e8050c032f8e48c5073cadd4201b434139a3fee9ce2c9a045ecc8352ff; exit=0; EXPECT=matched; output-sha256=737eefcdc565294dfb4c46be7959dd77034d40b34c23b8296b792d306abbad08; output-bytes=14; shell=/bin/sh; cwd=/home/user/dutyradar/history; path=80d6a361ebe1/16 entries

- [x] G15: the review skills of the project instructions ran on the screenshots and code, and every finding is fixed or answered in history/REVIEW-2.0.md
  EVIDENCE: history/REVIEW-2.0.md records the code review, design:accessibility-review (WCAG 2.2 AA), ux-design:ux-heuristics with refactoring-ui, unslop, impeccable audit and critique, and ux-design:steve-jobs-design-review, each with its findings marked fixed or declined with a reason; genjutsu:design-audit was not loadable in this session (recorded there). One accessibility item stays open: the law rows on the map are 17 px high, under the 24 px target of WCAG 2.5.8; listed in the pull request.

- [x] G16: the partner review in history/REVIEW-2.0.md says ready, with the One Thing, an empty fix list, and the byline, talk track and key figures on the keep list
  EVIDENCE: round 4 of the partner review (history/REVIEW-2.0.md, REVIEW.md "## Partner review") reads Verdict: ready, One Thing stated, Fix: None, Keep lists the byline, the talk track and the key figures; node tests/review.mjs partner prints PARTNER REVIEW READY.

- [x] G17: every CI check on the pull request's head is green
  EVIDENCE: PR #9 head 74e5cd0: both runs of "Figures, files, lean, Vici's checks, and the prototype in Chromium" (push and pull_request) completed success. The run on ae6813a failed the German guide fit at 1280 x 720 with CI's fonts; fixed in 74e5cd0. This ledger commit only changes history/ and is re-checked before merge.

- [ ] G18: merged by hand into main; GitHub Pages serves 3.0.0 at the live address
  EVIDENCE: pending

- [x] G19: the pull request lists what changed, the gate result, the skills used and what they found, For Vici and For the website, with the screenshots
  EVIDENCE: https://github.com/VictorPflueger/dutyradar/pull/9 description has What changed, Gates, Skills used and what they found, For Vici, For the website and eight screenshots with a link to all 72.

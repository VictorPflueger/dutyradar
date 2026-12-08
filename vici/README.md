# Vici, copied into this prototype

These files come unchanged from Vici 2.0, Victor Pflüger's design system
(<https://victorpflueger.github.io/ViciDesign/index.html>), from its main branch at commit **`bc5a0e6`**
(7 December 2026, package version 2.0.0; no release tag yet): its `dist/` and `assets/` folders whole, and its
`LICENSE`. The prototype loads them from here rather than from a CDN, so every page is served from this site
alone. All prototypes rebuilt on Vici 2.0 in this batch use this same commit.

| File here | What it is |
|---|---|
| `dist/vici.css` | Vici's stylesheet: tokens, light and dark theme, components, icons |
| `dist/vici.min.css` | The same, minified; the page links this one |
| `dist/vici-tokens.css` | The tokens alone, as custom properties |
| `dist/tokens.json` | Vici's token values, light and dark, for scripts and tests |
| `dist/vici-icons.svg` | The icon sprite |
| `dist/vici-theme.js` | Sets the theme before the page draws, from the visitor's choice under `vc-theme` |
| `dist/vici.js` | Vici's small script: theme toggle, tooltips, the How it works guide, key figures (`Vici.figure`) and the behaviours of its components |
| `assets/fonts/*` | Source Serif 4, Source Sans 3 and Source Code Pro, as the stylesheet expects them, with their licences |
| `assets/marks/*` | LinkedIn's [in] logo and the other platform marks, with where they come from |
| `assets/brand/*` | Victor's portrait for the byline, and Vici's brand files |
| `assets/brand/icons/*` | Vici's own favicons and app icons |
| `assets/docs/*` | Files Vici's documentation uses |
| `assets/logo/*` | Vici's logo |
| `assets/logo/archive/facet/*` | Earlier logos, kept by Vici |
| `assets/logo/archive/honeycomb/*` | Earlier logos, kept by Vici |
| `assets/logo/archive/vertex-hex/*` | Earlier logos, kept by Vici |
| `assets/logo/monogram/*` | Vici's monogram |
| `assets/logo/vertex/*` | Vici's mark |
| `assets/logo/wordmark/*` | Vici's wordmark |
| `LICENSE` | Vici's licence |

Keep the folder structure: the stylesheet finds the fonts at `../assets/fonts/`. Never edit these
files; a fix belongs in Vici, and comes here with its next release. `tests/files.mjs` compares every
file with ViciDesign at the commit above, and GitHub Actions checks ViciDesign out at the same commit.

**Licence.** `LICENSE` covers all of it: Vici's code is MIT-licensed; the fonts are under the SIL Open
Font License; Victor Pflüger's name, portrait and logo are reserved for his own use; LinkedIn's logo
belongs to LinkedIn.

**Updating.** When Vici 2.0 is tagged, copy its `dist/` and `assets/` folders and `LICENSE` over these,
change the commit above and in the GitHub Actions workflow, then run the tests and look at the page in
light and dark, in English and German.

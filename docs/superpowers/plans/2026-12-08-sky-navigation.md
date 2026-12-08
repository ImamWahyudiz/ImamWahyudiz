# Sky Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Replace the scrolling portfolio with the approved sky navigation. Five constellations act as section links. Clicking one zooms in and opens a closable content panel. Stars show hover windows.

**Architecture:** `src/sky/` holds the sky. It has a pure layout module (constellation shapes, placement, label boxes, zoom math; all unit-tested), a canvas starfield, and a controller (SVG render, routing, panel, tooltips). The existing section renderers become panel renderers. The reference implementation is the approved spike at `prototype/sky.html`. Port it and improve on it; don't reinvent it.

**Tech Stack:** Vite 6, vanilla JS ES modules, plain CSS, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-08-sky-navigation-design.md` (v1 spec `2026-12-08-portfolio-remake-design.md` still governs data and honesty).

## Global Constraints
- Branch `redesign/constellation`, current working tree. No pushing, no new deps. Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Colors: void `#04060d`, ink `#e8f1ff`, muted `#7d8bb0`, grid `#1a2340`, cyan `#00f2fe`, violet `#a855f7`. Fonts: JetBrains Mono for labels, Plus Jakarta Sans for body.
- Test viewports: 1440×900, 1280×720, 1024×768, 768×1024, 375×812, 360×640.
- Counts come from `src/data/github.json` only. Escape all data put into innerHTML or SVG (`src/lib/esc.js`).
- Reduced motion: no twinkle, no parallax, no zoom animation, no intro.
- UI tasks: invoke the `frontend-design` skill first. Verify in the browser pane (dev server `npm run dev`, port 3000) with screenshots at the test viewports.

## Review Focus
- Window resized while zoomed in: the constellation re-zooms correctly and nothing jumps off-screen.
- Deep link on load (`/#/projects`): opens zoomed, with no flash of the sky.
- Tooltip near a screen edge: flips or clamps so it stays fully visible.
- Touch: tapping a star shows its window and opens or scrolls to the panel item, with no hover-only dead ends.
- Panel collapsed and the user presses Esc: returns to the sky, and the panel state resets for the next open.

---

### Task 1: Sky module (layout, starfield, render, zoom, routing) replacing the page shell
**Files:** Create `src/sky/shapes.js` (5 constellation definitions: id, name, key, stars `[x,y,mag]` on a 1600×1000 chart, lines, portrait center on 900×1300), `src/sky/layout.js`, `src/sky/starfield.js`, `src/sky/sky.js`, `src/sky/sky.css`, `tests/sky-layout.test.mjs`. Modify `src/main.js` and `index.html` (body becomes the sky, add `<noscript>` fallback). Delete `src/components/{Hero,Navbar,Footer,Constellation}.js`, `src/lib/layout.js`, `tests/layout.test.mjs`, and the obsolete CSS in `src/index.css`. Keep the tokens.
**Interfaces (produces):**
- `layoutSky(W, H) -> { portrait, constellations: [{id, stars:[{x,y,r}], lines, box:{x,y,w,h}, label:{x,y,anchor}, sub:{x,y}}] }`: screen pixels. Portrait when `W < 720 || W/H < 0.9`. Landscape is chart × `k = min(W/1600, (H-80)/1000)`, centered. Portrait spreads the centers over the full height between y=110 and H-80.
- `labelBoxes(layout) -> {id, x, y, w, h}[]`: approximate text boxes (mono 12px label: width = chars × 8.6 + letter-spacing; 11px sub: chars × 6.8), used by tests.
- `zoomTransform(box, W, H, {portrait, panelOpen}) -> {tx, ty, s}`:
  - Landscape with panel open: target is the center of the area left of the panel (panel width `min(560, 0.46W)`), fit to 62% of that area's width and 62% of H.
  - Panel closed: target is the viewport center, fit to 70% of W and 70% of H.
  - Portrait with panel open: target `(W/2, 0.19H)`, fit to 80% of W and 30% of H.
  - Portrait with panel closed: viewport center, fit to 85% of W and 60% of H.
  - Scale is capped at 2.8 in all cases.
- `mountSky(root, {renderSection, itemsFor})`: renders everything and handles the hash routes `#/<id>`. `itemsFor(id) -> [{title, meta, hint}]` maps items to stars (brightest first).
- [ ] Tests (`tests/sky-layout.test.mjs`), for each test viewport:
  - `constellation boxes do not overlap`
  - `label and subtitle boxes do not overlap each other or any star (min 6px gap)`
  - `all label boxes are inside the viewport with 12px margin`
  - `zoomTransform keeps the zoomed box inside the target area`, for both panelOpen states
- [ ] `npm test` fails. Implement by porting the prototype and fixing what the tests catch: label placement goes below the box, or above it when there is no room below. Tests pass.
- [ ] The intro animation is a line draw via `stroke-dashoffset` plus a star fade, played once.
- [ ] Browser check at all test viewports for level 1 and for level 2 of each constellation (the panel can show the existing section renderer output for now). Commit.

### Task 2: Closable panel, star hover windows, text positioning polish
**Files:** Modify `src/sky/sky.js`, `src/sky/sky.css`. Create `src/sky/tooltip.js`. Add tests to `tests/sky-layout.test.mjs` for `placeTooltip`.
**Interfaces:**
- Consumes `layoutSky`, `zoomTransform`, `itemsFor`.
- Produces `placeTooltip(star:{x,y}, size:{w,h}, viewport:{W,H}, avoid?:{x,y,w,h}) -> {x, y, side}`. Prefers right-above. Flips horizontally or vertically to stay inside the viewport with an 8px margin and outside `avoid` (the open panel).
- [ ] Tests for `placeTooltip`: `prefers right of star`, `flips left near right edge`, `flips below near top edge`, `never overlaps avoid rect`.
- [ ] The panel gets a close button (icon plus visible label "Hide details", `aria-expanded`). When closed, the world re-zooms with `panelOpen:false` and a floating "Show details" button appears. On mobile the bottom sheet collapses to a 56px handle. Each open of a section starts with the panel open.
- [ ] Level 2: item stars become `<button>`-equivalent focusable SVG elements (`role="button"`, `tabindex="0"`, `aria-label` = item title). Hover or focus scales the star and adds a cyan ring, then shows the tooltip window (title, meta, and a hint "Click to open"). Click, Enter or Space opens the panel if it is closed, scrolls the item into view and highlights it for 1.5s. Hovering a panel item lights its star (as in the prototype). Item labels sit offset away from the constellation centroid so they never cross lines. Test this visually.
- [ ] Text polish: the panel's typographic rhythm is aligned to the 8px scale. The level-1 corner texts share one baseline grid (top 28px, sides 32px; mobile 20px). The breadcrumb is centered at the top. No text overlaps at any test viewport (verify with screenshots).
- [ ] Browser check. Touch is emulated with the mobile preset: tap a star to get its window and the panel item. Commit.

### Task 3: Section content, Hack Week #800, README star chart, cleanup
**Files:** Modify `src/components/{Contributions,HackWeek,Projects,Skills,Contact}.js` (panel-sized markup, no section/container wrappers), `src/data/profile.js`, `scripts/build-readme-svg.cjs`, `README.md` (via generator). Delete unused CSS, `src/lib/orgView.js` exports that are no longer used (keep the ones still used), and `prototype/` after porting.
- [ ] Panel renderers: each returns `{eyebrow, title, lead, itemsHtml}`. Items carry `data-item="<n>"` matching `itemsFor` order.
  - Contributions: org rows with a PR list.
  - Hack Week: summary, 3 layers, facts row (`hackweek.mergedCount` labelled "PRs merged in the project repo", plus "44 tests" and "SLES 16.1 report"), links.
  - Projects: rows with pills (private/fork/contributor) and links. Images are optional thumbnails, 120px wide, or none if they hurt the layout (your call; screenshot both).
  - Skills: groups.
  - Contact: links.
- [ ] Hack Week copy: `profile.hackweek.upstream = { epic: {repo:'openSUSE/docbuild', number:800, title:'LLMS Markdown Requirements'}, pr: {repo:'openSUSE/docbuild', number:833} }`. The panel and the README say the project builds on epic #800 and led to upstream PR #833. Remove the old `followUp` field.
- [ ] README header SVG: `build-readme-svg.cjs` draws the same 5 constellations (shapes imported from `src/sky/shapes.js` via dynamic import) with their labels and subtitles from data, on a void background with the faint grid, 860×420. Animation is a gentle SMIL opacity twinkle on a few stars only. Name and role go at top-left. No external fonts. The README hackweek line mentions epic #800. Running `build:readme` twice must be idempotent.
- [ ] `npm test`, `npm run build`, and a grep that finds no references to deleted files. Browser check of every panel at 1440 and 375. Commit.

### Task 2b: Earth opening scene and ascent into the sky
**Files:** Create `src/earth/scene.js` (SVG and DOM scene: sky gradient, horizon glow, far constellation silhouettes, plain, trees, skyline, road, billboard), `src/earth/cars.js`, `src/earth/ascent.js` (scroll-progress driver), `src/earth/earth.css`, and `tests/ascent.test.mjs`. Modify `src/main.js`, `src/sky/sky.js` (expose an `enabled` toggle and a progress hook so the faint silhouettes can interpolate into the real constellations), and `src/sky/starfield.js` (accept a brightness/sharpness parameter).
**Interfaces:**
- `ascentState(p: number 0..1) -> { groundY, haze, glow, skyStops:[...], starAlpha, constellationAlpha, labelsOn:boolean, skyInteractive:boolean }`. This is a pure mapping and is unit-tested. The thresholds:
  - ground fully exits at p=0.55
  - haze peaks at p≈0.6
  - constellation labels appear at p≥0.92
  - the sky is interactive at p=1
- `mountEarth(root, {onArrive, onLeave})`, `mountCars(layer, {reduced})`.
- [ ] Tests: `p=0 shows ground and no labels`, `p=1 sky interactive with labels`, `monotonic star alpha`, `ground exits before haze peak`, `clamps out of range`.
- [ ] Scroll model:
  - The document is not really scrolled. Use wheel, touch and key input to drive `p` with easing, or use a tall scroll spacer with `position: sticky`. Your call; the choice must work with mobile touch and must not fight the sky's own wheel/zoom handling.
  - At p=1 the scene locks into sky mode. Wheel up or swipe down at the sky root (no section open) drives p back toward 0.
  - Deep link `#/id` sets p=1 instantly.
- [ ] The billboard copy and stats come from `profile` and `github.json`. The photo is `./semi-formal.jpeg`. The billboard is legible at 360px.
- [ ] Cars: 3 SVG silhouette types with head- and taillights, random 4–10s gaps, both directions, paused when the tab is hidden, none under reduced motion.
- [ ] Reduced motion: no cars and no parallax, and the ascent is a crossfade.
- [ ] Browser check at all 6 viewports, with screenshots at p=0, 0.5 and 1. Commit.

### Task 4: Billboard redesign, Earth exit, road, general copy
**Spec:** "Addendum 2" in the spec. Every bullet there is a requirement.
**Files:** `src/earth/scene.js`, `src/earth/earth.css`, `src/earth/ascent.js` (keyframes only if needed), `src/earth/cars.js`, `src/data/profile.js`, `src/components/*.js` (leads only), `scripts/build-readme-svg.cjs` / `README.md` (intro copy), `index.html` (preload fonts if useful), new `src/assets/fonts/*.woff2` + `@font-face`, `public/semi-formal.*`.
- [ ] Billboard markup and CSS per Addendum 2 (structure, extension photo, varied type, sticker as ascend button, bottom plate). Keep Earth a11y: single h1 (the name), sticker is a `<button>` with an accessible name, focus visible.
- [ ] Fonts self-hosted (download woff2 from the official Google Fonts / upstream OFL repos), `@font-face` with swap; include the OFL licence text next to the files.
- [ ] Optimised photo; profile `photo` points to it; old jpeg deleted; grep for stale refs.
- [ ] Earth constellations moved up + dimmed lines that brighten with p.
- [ ] Ascent: ground layers fully gone before the limb shows; limb redesign (dark blue, land hint, city clusters, thick blue atmosphere, sunrise glow edge). Update the pure `ascentState(p)` tests for the new ordering invariant (ground opacity 0 at the p where limb opacity first > 0).
- [ ] Road centre line between lanes; cars opaque above markings.
- [ ] General copy in profile tagline / panel leads / README intro.
- [ ] `npm test`, `npx vite build`, README generator idempotent; browser screenshots at 1440×900, 768×1024, 375×812, 360×640 of the Earth scene, mid-ascent (limb visible) and sky. Commit.

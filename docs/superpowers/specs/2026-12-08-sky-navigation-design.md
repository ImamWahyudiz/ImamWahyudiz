# Sky navigation — Design v2

Supersedes the hero/page-structure parts of `2026-12-08-portfolio-remake-design.md`. That doc's data pipeline, audience and honesty rules still apply.

## Why
The user rejected v1. They found it misaligned, they found the constellation looked like a state machine, and the photo made the hero heavy. They want the constellation itself to be the main attraction **and** the navigation. Approved through a clickable prototype (`prototype/sky.html`, commit-free spike) with three revisions:
1. Careful text positioning, so labels never collide with stars, lines, the panel or screen edges.
2. The content panel can be closed, which shows the full zoomed constellation, and reopened.
3. In the zoomed view, hovering or focusing a star gives it a hover effect and a small window (tooltip) about that star's item.

## Experience
- **Level 1, the sky:** full-screen night sky made of a canvas starfield (twinkle and subtle mouse parallax) and a faint star-chart coordinate grid. Five constellations with real asterism shapes, one per section:
  - Contributions: Orion, center and largest.
  - Projects: Big Dipper.
  - Hack Week: Cassiopeia W.
  - Skills: Lyra.
  - Contact: Corona arc.

  Each has an uppercase mono label plus a one-line data subtitle. The name and role sit small at top-left, GitHub and Email at top-right, and a hint line at bottom-left. There is no photo.
- **Level 2, inside:** click, Enter, or keys 1–5 open a constellation. The world zooms (CSS transform) so the constellation fills the left area. Other constellations fade. A content panel slides in on the right on desktop, or as a bottom sheet on mobile. The constellation's stars map to the section's items (orgs, projects, layers, skill groups, contact links), and their item labels appear next to the stars.
- **Panel close/open:** a button collapses the panel. The constellation then re-centers to fill the full viewport. A "Show details" button brings the panel back. On mobile the sheet collapses to a handle.
- **Star hover window:** at level 2, stars that map to items are focusable buttons.
  - Hover or focus enlarges the star, adds a glow ring, and shows a small window with the item title, one meta line (e.g. "4 merged · 1 open"), and a hint.
  - The window flips to stay on screen.
  - Clicking a star opens the panel if it is collapsed, scrolls that item into view, and highlights it.
  - Hovering a panel item lights its star.
- **Routing:** `#/contributions` etc. Back, Esc and "Sky" return. Deep links work on load.
- **Intro:** on first load, stars fade in and constellation lines draw in once, in under 1.5s. Reduced motion skips all motion, including twinkle and zoom.

## Constraints
- Vanilla JS + Vite, with no new dependencies. Canvas 2D for the starfield; SVG for the constellations.
- The theme stays the same: void `#04060d`, ink `#e8f1ff`, muted `#7d8bb0`, chart grid `#1a2340`, cyan `#00f2fe`, violet `#a855f7`; JetBrains Mono for labels and Plus Jakarta Sans for body text.
- Labels must never overlap each other, stars, or the viewport edge at 1440×900, 1280×720, 1024×768, 768×1024, 375×812 and 360×640. This is enforced by a pure layout function with tests.
- Accessibility:
  - Constellations are links with labels.
  - Item stars are buttons.
  - The panel has a heading and focus moves into it.
  - Visible focus.
  - A `<noscript>` fallback lists the sections' content as links.
- All counts come from `github.json`. Hand-written facts stay in `profile.js`.
- The Hack Week story names the upstream epic [openSUSE/docbuild#800](https://github.com/openSUSE/docbuild/issues/800) "LLMS Markdown Requirements" (by maintainer tomschr) that the project builds on, plus the upstream PR #833.
- README header SVG is redrawn as the same star chart (5 labelled constellations, static, gentle SMIL twinkle). The rest of the README stays.

## Approaches (chosen: A)
- **A. 2D sky (canvas + SVG + CSS transform)** — light and crisp, precise alignment, good on mobile. **Chosen.**
- B. three.js 3D galaxy — most wow, but heavy, needs a dependency, risks jank on mobile and makes precise alignment harder.
- C. Scroll page with a sky menu — safest, but not what the user asked for.

## Removed
The scrolling page shell is removed: Hero, Navbar, Footer, the old Constellation component and its orbit layout, and the section-card CSS. The section renderers are kept and adapted to render inside the panel.

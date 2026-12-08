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

## Addendum: Earth opening scene (user request, approved 2026-12-08)
The page opens on Earth. Scrolling moves the camera up into the sky described above.

**Earth scene (scroll position 0)**
- Full-screen 2D flat silhouette scene at late dusk.
- Sky: a twilight gradient with a thin orange-to-blue horizon glow. Distant stars are visible. The 5 constellations show as faint glowing shapes with no labels and no detail, placed where they will be in the sky view.
- Ground: an empty Texas-like plain. A few small distant trees. A small distant city skyline silhouette.
- A road runs across the foreground.
- **Billboard** on two posts beside the road, lit by small spotlights. It holds:
  - the photo (`public/semi-formal.jpeg`)
  - name and role
  - a one-line tagline
  - 3 stats from `github.json`: merged upstream PRs, orgs, open PRs in review
  - GitHub and Email links
  - the cue "Scroll to look up ↓"
- **Cars:** 3 simple silhouette types (sedan, pickup, small truck) with headlights and taillights. They pass occasionally at random 4–10s intervals, in both directions, on separate lanes. There are no cars under reduced motion.

**Ascent (scroll, about 2 viewport heights)**
- The camera rises. The ground, road and billboard translate down and exit, with layered parallax (far layers move less).
- The sky gradient shifts from twilight to deep blue to black.
- An "exiting the atmosphere" effect: a haze layer and the horizon glow band sweep past, there is a slight brightness flash or film, and the stars brighten and sharpen.
- The faint constellation silhouettes interpolate into the real interactive constellations.
- At the end, sky mode activates (labels appear, clicks are enabled).

**Return and shortcuts**
- Scrolling or swiping up at the sky root, with no constellation open, descends back to Earth.
- Deep links (`#/id`) skip Earth.
- Keyboard: Space, PageDown, ↓ and Enter on the billboard cue ascend.
- Under reduced motion the ascent is an instant crossfade.

**Mobile**
- The billboard scales to fit the width and stays readable.
- Touch scroll drives the same ascent.

## Addendum 2: Billboard redesign and Earth exit (2026-12-09)

Supersedes the billboard contents above. Decided with the user in a grilling session.

**Billboard: concept A, "extension poster"**
- Structure: a real roadside billboard. Steel poles (2 or 3), a catwalk with railing and a ladder under the face, and 3 lamps on arms that cast visible light cones down onto the face.
- Photo: the transparent cut-out `public/semi-formal.png`, full colour, breaking above the board's top edge (the "extension"). Warm lamp light from above and a slight dusk grade so it looks lit outdoors. Ship an optimised copy (target ≤ 150 KB, WebP or PNG). Delete `public/semi-formal.jpeg`.
- Face: dark poster with a faint printed-paper texture (CSS/SVG noise, no image dependency if possible).
- Type, varied like a real ad:
  - "IMAM" huge, outlined (stroke #00f2fe), condensed bold display face.
  - "WAHYUDI" solid #e8f1ff, same display face, smaller.
  - Italic serif accent: "builds developer tools," (#e8f1ff) / "fixes them upstream." (#a855f7).
  - A round violet (#a855f7) "look up" sticker that is the ascend control (button, keyboard reachable, replaces "Scroll to look up").
  - Small plate at the bottom edge of the face: "Informatics student · Yogyakarta, Indonesia" plus GitHub · Email links.
  - No stats on the billboard.
- Fonts: Big Shoulders Display (800) for the name and Instrument Serif Italic for the accent, both SIL OFL, self-hosted woff2 in the repo (`src/assets/fonts/`), `font-display: swap`, latin subset; together ≤ 80 KB.
- Mobile (portrait ≤ 0.9 aspect): taller board, photo breaks out top-left, name stacked; all text readable at 360×640.

**Earth view details**
- Constellation silhouettes seen from Earth sit in the top ~40% of the sky, clear of the billboard. Lines at ~40% of the previous opacity, stars kept; lines brighten as the ascent begins. They still resolve into the real sky constellations.
- Road: the centre line sits between the two lanes; cars are opaque and drawn above all road markings, so no marking ever shows through a car body. Two lanes, opposite directions.

**Ascent: leaving Earth**
- Billboard, road, cars, trees and skyline slide down and are fully gone (opacity 0 / off-screen) before the planet limb becomes visible. Never both on screen.
- The limb must read as Earth seen from orbit at night: a curved dark-blue planet (not flat purple) with a faint land/ocean hint, warm city-light clusters, a thicker blue atmosphere band, and a small sunrise glow at one edge of the limb.

**Copy**
- Tone is general (anyone visiting: maintainers, recruiters, developers), no program names. Applies to the billboard, the panel leads, and the README intro. Facts unchanged (merged PRs, Hack Week, epic #800, PR #833).

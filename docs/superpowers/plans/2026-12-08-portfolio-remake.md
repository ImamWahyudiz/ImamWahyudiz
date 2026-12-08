# Portfolio + README Remake Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio site and GitHub profile README around a data-driven "Contribution Constellation", targeted at GSoC/internship reviewers.

**Architecture:** A Node script pulls PRs/repos from GitHub into `src/data/github.json` (committed snapshot, refreshed at build and daily in CI). The Vite + vanilla JS site renders sections from that JSON plus hand-written `src/data/profile.js`. A second script renders the README constellation SVG from the same JSON.

**Tech Stack:** Vite 6 (`base: './'` already set), vanilla JS ES modules (`package.json` has `"type": "module"`), plain CSS (drop Tailwind CDN), Node built-in test runner (`node --test`, Node 22 in CI / 25 locally), `gh` CLI in scripts.

**Spec:** `docs/superpowers/specs/2026-12-08-portfolio-remake-design.md`

## Global Constraints
- Work on branch `redesign/constellation` in the existing working tree (no worktree). Existing uncommitted changes may be overwritten. Never push to `main`.
- Theme: bg `#030712`, cyan `#00f2fe`, violet `#a855f7`; fonts JetBrains Mono (labels/data) + Plus Jakarta Sans (body). Futuristic but calm: thin 1px lines, subtle glow only on interactive/focus states, no particle background.
- Layout: one container `max-width: 1120px; padding-inline: clamp(16px, 4vw, 32px)`; 8px spacing scale; one type scale as CSS variables; every section starts with the same eyebrow + heading block, left-aligned to the container.
- No new runtime dependencies; no three.js; no Tailwind CDN.
- PR statuses and counts come only from `github.json`. Hand-written facts (e.g. "44 tests", maintainer discussion) live in `profile.js`.
- Honor `prefers-reduced-motion`. Constellation collapses to an accordion list below 720px. Must look right at 360px.
- Copy in English, concise, no buzzword stacks ("Client-Side & Offline-First Architect" style lines are out).
- UI tasks (2–5): implementer invokes the `frontend-design` skill before writing markup/CSS.

## Data rules (Task 1 decides these; others consume)
- Upstream PR = repo owner is not `ImamWahyudiz`. Keep `merged` and `open`; drop closed-unmerged.
- Denylist repo `kubernetes-sigs/contributor-playground` (learner-profile PR, padding).
- Group by owner (org). From today's data this yields: openSUSE (4 merged, 1 open), IndahCodee (3 merged, 1 open), open-telemetry (1 merged, 2 open), kubernetes-sigs (1 merged) -> `stats = {merged: 9, open: 4, orgs: 4}`. Closed PRs to deepeval, camel-ai, overleaf, omichelbraga must never appear (the old README wrongly lists deepeval/overleaf as "Under Review").
- Hack Week = merged PRs in `ImamWahyudiz/docbuild-llms-eval` (16 today; revert PR #29 is closed, excluded).
- Org display metadata (label, accent) lives in a small map in `profile.js` (`openSUSE`, `kubernetes-sigs` -> "Kubernetes SIGs", `open-telemetry` -> "OpenTelemetry", `IndahCodee` -> "Collaboration"); unknown orgs fall back to the raw owner name.

## Review Focus
- GitHub unreachable / `gh` missing / rate-limited during build -> keeps committed `github.json`, build exits 0.
- Org with only open PRs -> node renders with "open" styling and count 0 merged, no crash.
- Long PR titles -> clamp to 2 lines with full title in `title` attr; no horizontal scroll at 360px.
- Touch devices -> node selection by tap; keyboard -> nodes are buttons, Enter/Space select, visible focus ring.
- Reduced motion -> orbit animation off, everything still reachable.

---

### Task 1: GitHub data pipeline
**Files:** Create `scripts/lib/transform.cjs`, `scripts/fetch-github.cjs`, `tests/transform.test.mjs`, `src/data/github.json`; Modify `package.json`.
**Interfaces:**
- Produces `transformPRs(prs, {self, denylist, hackweekRepo})` -> `{ orgs: Org[], hackweek: {prs: PR[], mergedCount}, stats: {merged, open, orgs} }`.
  - Raw PR input shape = `gh search prs --json repository,title,state,url,createdAt,closedAt` items (`repository.nameWithOwner`, `state` in `merged|open|closed`).
  - `PR = {title, url, repo, state: 'merged'|'open', date}`; `Org = {name, merged, open, prs: PR[]}`; orgs sorted by `merged` desc then name; prs within an org merged-first then date desc.
- Produces `github.json` = `{generatedAt, orgs, hackweek, stats, repos: [{name, description, language, stars, url, pushedAt, isFork}]}`.
- [ ] Write tests: `counts merged and open, drops closed`, `excludes own repos except hackweek bucket`, `applies denylist`, `sorts orgs by merged desc`, `empty input yields zero stats`.
- [ ] `npm test` -> FAIL (module missing). Add script `"test": "node --test"`.
- [ ] Implement `transform.cjs`. `fetch-github.cjs`: shells out to `gh search prs --author ImamWahyudiz --limit 100 --json ...` and `gh repo list ImamWahyudiz --limit 100 --json ...`; on any error logs a warning, leaves `github.json` untouched, exits 0. Script `"fetch:data": "node scripts/fetch-github.cjs"`.
- [ ] `npm test` -> PASS. `npm run fetch:data` -> `github.json` stats equal `{merged: 9, open: 4, orgs: 4}` (or higher if new PRs landed), hackweek mergedCount 16.
- [ ] Commit.

### Task 2: Design system, shell, nav, footer
**Files:** Rewrite `index.html` (drop Tailwind CDN and its config, keep meta/OG but rewrite copy, keep favicon), `src/index.css`, `src/main.js`, `src/components/Navbar.js`, `src/components/Footer.js`; Create `src/data/profile.js`.
**Interfaces:**
- Produces `profile` (named export) = `{name, handle, role, tagline, location, photo: './semi-formal.jpeg', socials: {github, linkedin, email}, orgMeta, hackweek: {title, url, repo, summary, layers: [{name, detail}], facts: [{label, value}]}, projects: [{repo, title, summary, image, tags, demo?}], skills: [{group, items: string[]}]}`. Reuse email/LinkedIn/GitHub URLs from current `src/data/profileData.js`.
- Produces CSS tokens/classes: `--space-1..8`, `--fs-xs..3xl`, `.container`, `.section`, `.section-head` (eyebrow + h2 + optional lead), `.card`, `.pill`, `.pill--merged`, `.pill--open`, `.btn`, `.btn--ghost`.
- Components keep the pattern `render*(): string` + optional `setup*()`; `main.js` mounts sections in order: Hero, Contributions, HackWeek, Projects, Skills, Contact (stubs returning empty sections are fine until their tasks land).
- [ ] Sticky nav: name mark left, links (Contributions, Hack Week, Projects, Skills, Contact) right, active-section highlight via IntersectionObserver, mobile menu button below 720px.
- [ ] `npm run build` succeeds; dev server at 1440 and 375px shows aligned nav/footer, no console errors.
- [ ] Commit.

### Task 3: Constellation + Hero
**Files:** Create `src/lib/layout.js`, `tests/layout.test.mjs`, `src/components/Constellation.js`; Rewrite `src/components/Hero.js`.
**Interfaces:**
- Consumes `github.json.orgs`, `stats`; `profile.orgMeta`, `profile.photo`.
- Produces `layoutNodes(count: number, {radius: [inner, outer]})` -> `{x, y, ring}[]` (unit-free coordinates centered at 0,0; ring 0 for up to 4 nodes, overflow to ring 1).
- Produces `renderConstellation(orgs): string`, `setupConstellation(root: HTMLElement): void`.
- [ ] Tests: `returns count points`, `deterministic for same input`, `min pairwise distance > 0.35*inner radius for 1..8 nodes`, `count 0 returns []`.
- [ ] Implement layout (evenly spaced angles, offset ring 1 by half step).
- [ ] Constellation: SVG orbit rings + connector lines; center = holographic ID card (photo, name, role, handle) built in HTML over the SVG; each org node is a `<button>` sized by merged count, labelled with org label + merged count. Selecting a node (hover on fine pointers, click/tap, Enter/Space) opens a detail panel beside the figure listing that org's PRs (repo, 2-line-clamped title, status pill, link). Default selection = first org. Slow CSS orbit drift; off under reduced motion. Below 720px render an accordion list of the same data instead.
- [ ] Hero: two columns on desktop (copy left, constellation right), stacked on mobile. Copy: name, role line, one-sentence tagline, 3 stats (`stats.merged` merged upstream PRs, `stats.orgs` orgs, Hack Week PRs), CTAs: "View contributions" (anchor) and "GitHub".
- [ ] `npm test` passes; browser check at 1440/375: node select by click, tap, keyboard; reduced-motion emulation stops drift. Commit.

### Task 4: Contributions + Hack Week sections
**Files:** Create `src/components/Contributions.js`, `src/components/HackWeek.js`.
- [ ] Contributions: grid of org cards (2 cols desktop, 1 mobile), header row with org label + merged/open counts, PR list with status pills; titles 2-line clamped with `title` attr.
- [ ] HackWeek: case study for `docbuild-llms-eval` — context (openSUSE Hack Week 26, scoped with a docbuild maintainer), the 3 layers (llms.txt + silent-loss auditor; FastMCP server `docbuild-llms-mcp`; navigation benchmark + HTML scorecard), facts row (merged PRs from data, `44 tests`, SLES 16.1 evaluation report), links to hackweek page (`https://hackweek.opensuse.org/26/projects/ai-readiness-eval-and-mcp-testbed-for-docbuild-llms-dot-txt`) and repo. Also cite upstream follow-up `openSUSE/docbuild#833` if present in data.
- [ ] Verify 360px no overflow; commit.

### Task 5: Projects, Skills, Contact; remove dead code
**Files:** Rewrite `src/components/Projects.js`, `src/components/Contact.js`; Create `src/components/Skills.js`; Delete `src/components/{Terminal,GitHubStats,TechStack,Timeline}.js`, `src/utils/{particles,audio,techIcons}.js`, `src/data/profileData.js`, `scripts/{build-lanyard,build-terminal-banner,build-tech-matrix}.cjs`, `public/{about-terminal,connect-hub,cyber-header,lanyard,terminal-banner,tech-matrix}.svg`, `public/foto-formal.jpeg` only if unused.
- [ ] Projects: 5 featured cards using existing images in `public/projects/` — Cherdocky (`cherdocky-preview.png`, demo `https://imamwahyudiz.github.io/Cherdocky/`), modeldrift (`modeldrift-architecture.svg`), pnetlab-mcp-server (`pnetlab-mcp-architecture.svg`, marked fork), HMPS Platform (`hmps-dashboard.svg`, repo `HMIT-UINSUKA/HMPS-Platform`), Bank Statement Converter (`bank-converter-workflow.svg`). Language/stars from `github.json.repos` when the repo is there. Look at each image first; drop one that looks broken.
- [ ] Skills: 5 groups as chip lists (Languages; Web; Systems & AI tooling; Infra & observability; Networking & security), max ~6 items each.
- [ ] Contact: short invite line aimed at mentors/internships + email, GitHub, LinkedIn.
- [ ] Remove `build:assets` references to deleted scripts. `npm run build` passes, no dangling imports (`grep` for deleted module names returns nothing). Commit.

### Task 6: README + SVG generator + CI
**Files:** Create `scripts/build-readme-svg.cjs`, `.github/workflows/refresh-data.yml`; Rewrite `README.md`; Modify `package.json`, `.github/workflows/deploy-pages.yml`.
- [ ] Generator writes `public/constellation.svg` (~860x360, own dark background, rounded): left = name, role, 3 stats; right = orbit with org nodes from `github.json` (no photo — external/base64 images are heavy; use an initials glyph). Animation via SMIL/CSS inside the SVG only. Script `"build:readme": "node scripts/build-readme-svg.cjs"`; `"prebuild": "npm run fetch:data && npm run build:readme"`.
- [ ] README mirrors the site: header SVG, one-line pitch + portfolio link, upstream contributions table grouped by org (generated section between `<!-- CONTRIB:START -->`/`<!-- CONTRIB:END -->` markers, rewritten by the same script), Hack Week case study, 5 featured projects, skills line, contact. No streak/stats/typing widgets.
- [ ] `refresh-data.yml`: daily cron + manual; `contents: write`; runs fetch + build:readme with `GH_TOKEN: ${{ github.token }}`; commits `src/data/github.json`, `public/constellation.svg`, `README.md` if changed. `deploy-pages.yml`: add the same daily `schedule` (bot pushes don't trigger other workflows) and pass `GH_TOKEN` to the build step.
- [ ] Run generator; open SVG in browser to check; preview README rendering (e.g. render markdown locally or inspect); commit.

### Task 7: Verify
- [ ] `npm test` all pass; `npm run build` succeeds; `npm run preview` screenshots at 1440/768/375 for every section; console free of errors.
- [ ] Whole-branch review; report real output to the user.

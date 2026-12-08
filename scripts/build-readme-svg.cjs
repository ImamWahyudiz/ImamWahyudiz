// Generates public/constellation.svg and rewrites the generated blocks in README.md.
// Reads src/data/github.json, src/data/profile.js and src/sky/{shapes,subs}.js (ESM, loaded via dynamic import).
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const SVG_OUT = path.join(ROOT, 'public', 'constellation.svg');
const README = path.join(ROOT, 'README.md');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mdCell = (s) =>
  String(s).replace(/\|/g, '\\|').replace(/[\[\]]/g, '\\$&').replace(/</g, '&lt;').replace(/`/g, '\\`');

const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const SANS = "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const VOID = '#04060d', INK = '#e8f1ff', MUTED = '#7d8bb0', FAINT = '#1a2340';
const f1 = (n) => Math.round(n * 10) / 10;

// Header image: the same five constellations as the site, drawn from src/sky/shapes.js on the void with the faint grid.
// SHAPES and makeSubs come from the ES modules (loaded by main()); passing them in keeps this function synchronous.
function buildSvg(profile, github, { SHAPES, makeSubs }) {
  const W = 860, H = 420;
  const subs = makeSubs(github.stats.merged, profile.projects.length, profile.skills.length);

  // Fit all stars into the right-hand region, leaving the top-left for the name and room under the shapes for labels.
  const all = SHAPES.flatMap((c) => c.stars);
  const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
  const y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
  const R = { x: 250, y: 96, w: 570, h: 262 };
  const k = Math.min(R.w / (x1 - x0), R.h / (y1 - y0));
  const ox = R.x + (R.w - (x1 - x0) * k) / 2 - x0 * k, oy = R.y + (R.h - (y1 - y0) * k) / 2 - y0 * k;
  const px = (x) => f1(ox + x * k), py = (y) => f1(oy + y * k);

  // Faint coordinate grid, as in the sky: declination arcs and meridians around an off-screen pole.
  const gcx = W * 0.5, gcy = -H * 0.9, grid = [];
  for (let i = 1; i <= 6; i++) {
    const r = H * 0.9 + i * W * 0.17;
    grid.push(`<path d="M ${f1(gcx - r)} ${f1(gcy)} A ${f1(r)} ${f1(r)} 0 0 0 ${f1(gcx + r)} ${f1(gcy)}"/>`);
  }
  for (let a = -60; a <= 60; a += 15) {
    const t = ((a + 90) * Math.PI) / 180, L = W * 2.4;
    grid.push(`<path d="M ${gcx} ${gcy} L ${f1(gcx + L * Math.cos(t))} ${f1(gcy + L * Math.sin(t))}"/>`);
  }

  // Deterministic dust so repeated runs produce identical files.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const dust = Array.from({ length: 70 }, () => {
    const x = f1(rnd() * W), y = f1(rnd() * H), r = f1(0.4 + rnd() * 0.7), o = f1(0.2 + rnd() * 0.4);
    return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`;
  }).join('');

  const groups = SHAPES.map((c, ci) => {
    const pts = c.stars.map(([x, y, r]) => ({ x: px(x), y: py(y), r }));
    const cx = f1(pts.reduce((m, p) => m + p.x, 0) / pts.length), by = Math.max(...pts.map((p) => p.y));
    const twinkle = (c.stars.length > 2 ? (ci * 2 + 1) % c.stars.length : -1);
    const lines = c.lines.map(([i, j]) => `<line x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[j].x}" y2="${pts[j].y}"/>`).join('');
    const stars = pts
      .map((p, i) => {
        const anim = i === twinkle
          ? `<animate attributeName="opacity" values="1;0.35;1" dur="${4 + ci * 0.7}s" begin="-${ci * 1.3}s" repeatCount="indefinite"/>`
          : '';
        return `<circle cx="${p.x}" cy="${p.y}" r="${f1(p.r * 4 * k + 2)}" fill="url(#halo)" opacity="0.5"/><circle cx="${p.x}" cy="${p.y}" r="${f1(p.r * 0.75)}" fill="${INK}">${anim}</circle>`;
      })
      .join('');
    return `<g>
    <g stroke="${INK}" stroke-opacity="0.28" stroke-width="1">${lines}</g>
    ${stars}
    <text x="${cx}" y="${f1(by + 22)}" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="600" letter-spacing="1.5" fill="${INK}">${esc(c.name)}</text>
    <text x="${cx}" y="${f1(by + 35)}" text-anchor="middle" font-family="${MONO}" font-size="9" fill="${MUTED}">${esc(subs[c.id] ?? c.sub)}</text>
  </g>`;
  }).join('\n  ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(profile.name)}: night sky of five constellations for contributions, Hack Week, projects, skills and contact">
  <defs>
    <radialGradient id="halo"><stop offset="0" stop-color="#bfefff" stop-opacity="0.55"/><stop offset="1" stop-color="#00f2fe" stop-opacity="0"/></radialGradient>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" rx="16" fill="${VOID}"/>
  <g clip-path="url(#frame)">
    <g fill="none" stroke="${FAINT}" stroke-width="1">${grid.join('')}</g>
    <g fill="${INK}">${dust}</g>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${FAINT}"/>

  <text x="40" y="52" font-family="${SANS}" font-size="24" font-weight="800" fill="${INK}">${esc(profile.name)}</text>
  <text x="40" y="74" font-family="${MONO}" font-size="11" fill="${MUTED}">${esc(profile.role)}</text>

  ${groups}
</svg>
`;
}

function buildTable(profile, github) {
  const label = (o) => (profile.orgMeta[o.name] || {}).label || o.name;
  const badge = (s) => (s === 'merged' ? 'Merged' : 'Open');
  const rows = (list) =>
    list
      .flatMap((o) =>
        o.prs.map((p, i) => {
          const num = p.url.split('/').pop();
          const repo = p.repo.split('/')[1];
          return `| ${i === 0 ? `**${mdCell(label(o))}**` : ''} | [${mdCell(p.title)}](${p.url}) | \`${repo}#${num}\` | ${badge(p.state)} |`;
        })
      )
      .join('\n');
  const head = '| Organization | Pull request | Repo | Status |\n| --- | --- | --- | --- |';
  const { merged, open, orgs } = github.stats;
  let out = `${merged} merged and ${open} open pull requests across ${orgs} organizations. Counts are refreshed daily from the GitHub API.\n\n${head}\n${rows(github.orgs)}`;
  if (github.collab && github.collab.length) {
    out += `\n\n<sub>Collaborations (contributions to a peer's project, not counted above)</sub>\n\n${head}\n${rows(github.collab)}`;
  }
  return out;
}

function buildHackweek(profile, github) {
  const hw = profile.hackweek;
  const facts = [{ value: github.hackweek.mergedCount, label: 'PRs merged in the project repo' }, ...hw.facts].map((f) => `${mdCell(f.value)} ${mdCell(f.label)}`);
  const { epic, pr } = hw.upstream;
  const link = (r, text, kind, n) => `[${text}](https://github.com/${r}/${kind}/${n})`;
  return `${facts.join(' | ')}. Builds on epic ${link(epic.repo, `${epic.repo}#${epic.number}`, 'issues', epic.number)} (${mdCell(epic.title)}) and led to upstream PR ${link(pr.repo, `${pr.repo}#${pr.number}`, 'pull', pr.number)}.`;
}

function buildProjects(profile) {
  const rows = profile.projects.map((p) => {
    const url = `https://github.com/${p.repo.includes('/') ? p.repo : 'ImamWahyudiz/' + p.repo}`;
    const tag = p.private ? 'private repo' : p.contributor ? 'contributor' : p.fork ? 'fork' : '';
    const name = p.private
      ? mdCell(p.title)
      : `[${mdCell(p.title)}](${url})${p.demo ? ` ([demo](${p.demo}))` : ''}`;
    return `| ${name}${tag ? ` (${tag})` : ''} | ${mdCell(p.summary)} |`;
  });
  return '| Project | What it is |\n| --- | --- |\n' + rows.join('\n');
}

function replaceBlock(text, name, body) {
  const start = `<!-- ${name}:START -->`;
  const end = `<!-- ${name}:END -->`;
  const s = text.indexOf(start);
  const e = text.indexOf(end);
  if (s === -1 || e === -1 || e < s) throw new Error(`README.md is missing ${name}:START/END markers`);
  return text.slice(0, s + start.length) + '\n' + body + '\n' + text.slice(e);
}

async function main() {
  const load = (...p) => import(pathToFileURL(path.join(ROOT, ...p)).href);
  const { profile } = await load('src', 'data', 'profile.js');
  const { SHAPES } = await load('src', 'sky', 'shapes.js');
  const { makeSubs } = await load('src', 'sky', 'subs.js');
  const github = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'github.json'), 'utf8'));

  fs.writeFileSync(SVG_OUT, buildSvg(profile, github, { SHAPES, makeSubs }));

  let readme = fs.readFileSync(README, 'utf8');
  readme = replaceBlock(readme, 'CONTRIB', buildTable(profile, github));
  readme = replaceBlock(readme, 'HACKWEEK', buildHackweek(profile, github));
  readme = replaceBlock(readme, 'PROJECTS', buildProjects(profile));
  fs.writeFileSync(README, readme);
  console.log('constellation.svg and README updated');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[build-readme-svg]', err);
    process.exit(1);
  });
}

module.exports = { buildSvg, buildHackweek };

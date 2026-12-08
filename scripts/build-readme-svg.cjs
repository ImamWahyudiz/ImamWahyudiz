// Generates public/constellation.svg and rewrites the contributions table in README.md.
// Reads src/data/github.json and src/data/profile.js (ESM, loaded via dynamic import).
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

const orgLabels = (profile, github) =>
  github.orgs.map((o) => (profile.orgMeta[o.name] || {}).label || o.name);
const joinList = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(''));

const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const SANS = "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const CYAN = '#00f2fe';
const VIOLET = '#a855f7';

function buildSvg(profile, github) {
  const W = 860, H = 360;
  const cx = 650, cy = 176, r = 125;
  const orgs = github.orgs;
  const label = (o) => (profile.orgMeta[o.name] || {}).label || o.name;
  const accent = (o) => (profile.orgMeta[o.name] || {}).accent || CYAN;
  const DUR = 40;

  const stats = [
    [github.stats.merged, 'merged'],
    [github.stats.open, 'open'],
    [github.stats.orgs, 'orgs'],
  ];
  const statsSvg = stats
    .map(([n, l], i) => {
      const x = 48 + i * 112;
      return `<text x="${x}" y="262" font-family="${MONO}" font-size="34" font-weight="700" fill="${CYAN}">${esc(n)}</text>` +
        `<text x="${x}" y="284" font-family="${MONO}" font-size="12" letter-spacing="1" fill="#94a3b8">${esc(l.toUpperCase())}</text>`;
    })
    .join('\n  ');

  const nodes = orgs
    .map((o, i) => {
      const begin = -((DUR / orgs.length) * i);
      const c = accent(o);
      const open = o.merged === 0;
      const name = label(o);
      const w = Math.max(70, name.length * 8 + 22);
      return `<g>
      <animateMotion dur="${DUR}s" begin="${begin}s" repeatCount="indefinite" path="M ${r},0 a ${r},${r} 0 1,1 ${-2 * r},0 a ${r},${r} 0 1,1 ${2 * r},0"/>
      <circle r="7" fill="${open ? '#030712' : c}" stroke="${c}" stroke-width="1.5"${open ? ' stroke-dasharray="3 2"' : ''}/>
      <rect x="${-w / 2}" y="14" width="${w}" height="34" rx="6" fill="#030712" fill-opacity="0.85" stroke="${c}" stroke-opacity="0.5"/>
      <text y="29" text-anchor="middle" font-family="${MONO}" font-size="11" font-weight="700" fill="${c}">${esc(name)}</text>
      <text y="42" text-anchor="middle" font-family="${MONO}" font-size="10" fill="#94a3b8">${esc(o.merged)} merged${o.open ? ` / ${esc(o.open)} open` : ''}</text>
    </g>`;
    })
    .join('\n    ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(profile.name)}: ${esc(github.stats.merged)} merged and ${esc(github.stats.open)} open upstream pull requests to ${esc(joinList(orgLabels(profile, github)))}">
  <defs>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${CYAN}" stop-opacity="0.5"/>
      <stop offset="1" stop-color="${VIOLET}" stop-opacity="0.5"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${VIOLET}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${VIOLET}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="#030712" stroke="url(#edge)"/>
  <circle cx="${cx}" cy="${cy}" r="170" fill="url(#glow)"/>

  <text x="48" y="92" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${CYAN}">UPSTREAM CONTRIBUTOR</text>
  <text x="48" y="140" font-family="${SANS}" font-size="44" font-weight="800" fill="#f8fafc">${esc(profile.name)}</text>
  <text x="48" y="172" font-family="${SANS}" font-size="16" fill="#cbd5e1">${esc(profile.role)}</text>
  <line x1="48" y1="208" x2="400" y2="208" stroke="#1e293b"/>
  ${statsSvg}
  <text x="48" y="326" font-family="${MONO}" font-size="11" fill="#64748b">upstream PRs to ${esc(orgLabels(profile, github).join(', '))}</text>

  <g transform="translate(${cx} ${cy})">
    <circle r="${r}" fill="none" stroke="${CYAN}" stroke-opacity="0.35" stroke-width="1"/>
    <circle r="${r - 38}" fill="none" stroke="${CYAN}" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="2 5"/>
    <circle r="36" fill="#0b1220" stroke="url(#edge)" stroke-width="1.5"/>
    <text y="9" text-anchor="middle" font-family="${MONO}" font-size="26" font-weight="700" fill="${CYAN}">IW</text>
    ${nodes}
  </g>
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
  const facts = [`${github.hackweek.mergedCount} PRs merged in the project repo`, ...hw.facts.map((f) => `${f.label}: ${f.value}`)];
  const { repo, number } = hw.followUp;
  return `${facts.join(' | ')}. Upstream follow-up: [${repo}#${number}](https://github.com/${repo}/pull/${number}).`;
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
  const { profile } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'profile.js')).href);
  const github = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'github.json'), 'utf8'));

  fs.writeFileSync(SVG_OUT, buildSvg(profile, github));

  let readme = fs.readFileSync(README, 'utf8');
  readme = replaceBlock(readme, 'CONTRIB', buildTable(profile, github));
  readme = replaceBlock(readme, 'HACKWEEK', buildHackweek(profile, github));
  readme = replaceBlock(readme, 'PROJECTS', buildProjects(profile));
  fs.writeFileSync(README, readme);
  console.log('constellation.svg and README updated');
}

main().catch((err) => {
  console.error('[build-readme-svg]', err);
  process.exit(1);
});

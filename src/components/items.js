import { orgMeta } from '../lib/orgView.js';

const firstWord = (s) => s.split(/[ :]/)[0];

// Items shown as stars in each zoomed constellation, brightest star first. `label` is the short text next to the star.
// The panel renderers number their rows with data-item in this same order.
export const itemsFor = (id, { profile, github }) => ({
  contributions: () =>
    github.orgs.map((o) => ({ title: orgMeta(o.name).label, meta: `${o.merged} merged · ${o.open} open`, hint: 'See the pull requests' })),
  hackweek: () =>
    profile.hackweek.layers.map((l, i) => ({ title: l.name, label: firstWord(l.name), meta: `Layer ${i + 1}`, hint: l.detail })),
  projects: () =>
    profile.projects.map((p) => ({
      title: p.title,
      meta: p.private ? 'Private repo' : p.contributor ? 'Contributor' : p.fork ? 'Fork' : 'Project',
      hint: p.summary,
    })),
  skills: () =>
    profile.skills.map((g) => ({ title: g.group, label: firstWord(g.group), meta: `${g.items.length} tools`, hint: g.items.slice(0, 4).join(' · ') })),
  contact: () => [
    { title: 'Email', meta: profile.socials.email, hint: 'Fastest way to reach me' },
    { title: 'GitHub', meta: profile.handle, hint: 'Open source work' },
    { title: 'LinkedIn', meta: profile.name, hint: 'Professional profile' },
  ],
}[id]?.() ?? []);

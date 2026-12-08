import './index.css';
import github from './data/github.json';
import { profile } from './data/profile.js';
import { orgMeta } from './lib/orgView.js';
import { mountSky } from './sky/sky.js';
import { mountEarth } from './earth/scene.js';
import { renderContributions } from './components/Contributions.js';
import { renderHackWeek } from './components/HackWeek.js';
import { renderProjects } from './components/Projects.js';
import { renderSkills } from './components/Skills.js';
import { renderContact } from './components/Contact.js';

const sections = {
  contributions: renderContributions,
  hackweek: renderHackWeek,
  projects: renderProjects,
  skills: renderSkills,
  contact: renderContact,
};
const firstWord = (s) => s.split(/[ :]/)[0];

// Items shown as stars in each zoomed constellation, brightest star first. `label` is the short text next to the star.
const itemsFor = (id) => ({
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

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (!app) return;
  // The page opens on Earth; the sky is inert until the ascent reaches it. Earth is the intro, so the sky skips its own.
  const sky = mountSky(app, { renderSection: (id) => sections[id](), itemsFor, intro: false });
  mountEarth(document.body, {
    onProgress: sky.setProgress,
    onArrive: () => sky.setInteractive(true),
    onLeave: () => sky.setInteractive(false),
  });
});

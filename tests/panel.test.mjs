import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { panelHtml } from '../src/components/panel.js';
import { sections, renderSection } from '../src/components/index.js';
import { itemsFor } from '../src/components/items.js';
import { profile } from '../src/data/profile.js';

const github = JSON.parse(fs.readFileSync(new URL('../src/data/github.json', import.meta.url), 'utf8'));
const data = { profile, github };
const ids = Object.keys(sections);

test('panelHtml composes eyebrow, focusable h2, lead, then items; escapes text but not items', () => {
  const html = panelHtml({ eyebrow: 'A<b>', title: 'T"x', lead: 'L&M', itemsHtml: '<ol id="x"></ol>' });
  assert.ok(html.includes('&lt;b&gt;') && !html.includes('A<b>'));
  assert.ok(html.includes('<h2 tabindex="-1">T&quot;x</h2>'));
  assert.ok(html.includes('L&amp;M'));
  assert.ok(html.indexOf('eyebrow') < html.indexOf('<h2') && html.indexOf('<h2') < html.indexOf('lead') && html.indexOf('lead') < html.indexOf('<ol id="x">'));
});

for (const id of ids) {
  test(`${id}: data-item runs 0..n-1 in document order and matches itemsFor`, () => {
    const html = renderSection(id, data);
    const found = [...html.matchAll(/data-item="(\d+)"/g)].map((m) => +m[1]);
    const n = itemsFor(id, data).length;
    assert.ok(n > 0);
    assert.deepEqual(found, Array.from({ length: n }, (_, i) => i));
    assert.ok(html.includes('<h2 tabindex="-1">'));
  });
}

test('hackweek: merged count comes from data; epic #800 and PR #833 are named', () => {
  const html = renderSection('hackweek', { profile, github: { ...github, hackweek: { ...github.hackweek, mergedCount: 77 } } });
  assert.ok(html.includes('>77<') && html.includes('PRs merged in the project repo'));
  assert.ok(html.includes('44') && html.includes('SLES 16.1'));
  assert.ok(html.includes('docbuild#800') && html.includes('docbuild#833'));
  assert.ok(html.includes('/issues/800') && html.includes('/pull/833'));
  assert.ok(html.includes(`href="${profile.hackweek.blog}"`) && html.includes('>Blog post</a>'));
  assert.equal(profile.hackweek.followUp, undefined);
  assert.deepEqual(profile.hackweek.upstream.epic, { repo: 'openSUSE/docbuild', number: 800, title: 'LLMS Markdown Requirements' });
  assert.deepEqual(profile.hackweek.upstream.pr, { repo: 'openSUSE/docbuild', number: 833 });
});

test('renderers escape data', () => {
  const evil = { ...profile, projects: profile.projects.map((p) => ({ ...p, title: '<img onerror=x>', summary: '<script>' })), skills: [{ group: '<i>', items: ['<u>'] }] };
  for (const id of ['projects', 'skills']) {
    const html = renderSection(id, { profile: evil, github });
    assert.ok(!/<img|<script|<i>|<u>/.test(html), id);
  }
});

test('no colored side stripes are emitted inline', () => {
  for (const id of ids) assert.ok(!/border-left|style="/.test(renderSection(id, data)), id);
});

test('hostile strings are escaped in contributions, hackweek and contact', async () => {
  const { esc } = await import('../src/lib/esc.js');
  const X = '"><img src=x onerror=alert(1)><script>&\'';
  const hostile = { ...profile,
    socials: { github: X, linkedin: X, email: X },
    hackweek: { ...profile.hackweek,
      blog: X,
      layers: profile.hackweek.layers.map((l) => ({ ...l, name: X })),
      facts: [{ label: X, value: X }],
      upstream: { ...profile.hackweek.upstream, epic: { ...profile.hackweek.upstream.epic, title: X } } } };
  const org = { name: X, merged: 1, open: 0, prs: [{ title: X, repo: 'a/b', url: 'https://x/pull/1', state: 'merged' }] };
  const gh = { ...github, orgs: [org], collab: [org] };
  for (const id of ids) {
    const html = renderSection(id, { profile: hostile, github: gh });
    assert.ok(!/<img|<script/.test(html), `${id}: raw tag`);
    assert.ok(!html.includes(X), `${id}: unescaped value`);
  }
  assert.ok(renderSection('contributions', { profile: hostile, github: gh }).includes(esc(X)));
  assert.ok(renderSection('hackweek', { profile: hostile, github: gh }).includes(esc(X)));
  assert.ok(renderSection('contact', { profile: hostile, github: gh }).includes(esc(X)));
});

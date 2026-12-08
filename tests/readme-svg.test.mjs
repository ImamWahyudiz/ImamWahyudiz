import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { profile } from '../src/data/profile.js';
import { SHAPES } from '../src/sky/shapes.js';
import { makeSubs } from '../src/sky/subs.js';

const { buildSvg, buildHackweek } = createRequire(import.meta.url)('../scripts/build-readme-svg.cjs');
const github = JSON.parse(fs.readFileSync(new URL('../src/data/github.json', import.meta.url), 'utf8'));
const svg = buildSvg(profile, github, { SHAPES, makeSubs });

test('svg is 860x420 and carries the five constellation labels and data subtitles', () => {
  assert.match(svg, /viewBox="0 0 860 420"/);
  for (const s of SHAPES) assert.ok(svg.includes(`>${s.name}</text>`), s.name);
  const subs = makeSubs(github.stats.merged, profile.projects.length, profile.skills.length);
  assert.ok(svg.includes(`>${subs.contributions}</text>`));
  assert.ok(svg.includes(profile.name) && svg.includes(profile.role));
});

test('svg has no external resources and only a few SMIL twinkles', () => {
  assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(svg));
  assert.ok(!/@import|@font-face|url\(['"]?http|<image|<script/.test(svg));
  const n = (svg.match(/<animate /g) ?? []).length;
  assert.ok(n >= 3 && n <= 8, `twinkles: ${n}`);
});

test('svg is deterministic', () => {
  assert.equal(svg, buildSvg(profile, github, { SHAPES, makeSubs }));
});

test('hackweek README line names epic #800 and PR #833 with counts from data', () => {
  const line = buildHackweek(profile, github);
  assert.ok(line.includes('#800') && line.includes('#833'));
  assert.ok(line.includes(`${github.hackweek.mergedCount} PRs merged in the project repo`));
  assert.ok(line.includes('44 tests') && line.includes('SLES 16.1 report'));
});

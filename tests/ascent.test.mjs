import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ascentState, stepProgress } from '../src/earth/ascent.js';

test('p=0 shows ground and no labels', () => {
  const s = ascentState(0);
  assert.equal(s.groundY, 0);
  assert.equal(s.glow, 1);
  assert.equal(s.limbGlow, 0);
  assert.equal(s.haze, 0);
  assert.equal(s.labelsOn, false);
  assert.equal(s.skyInteractive, false);
  assert.ok(s.constellationAlpha > 0 && s.constellationAlpha < 0.5, 'silhouettes are faint');
});

test('p=1 sky interactive with labels', () => {
  const s = ascentState(1);
  assert.equal(s.groundY, 1);
  assert.equal(s.haze, 0);
  assert.equal(s.limbGlow, 0);
  assert.equal(s.labelsOn, true);
  assert.equal(s.skyInteractive, true);
  assert.equal(s.constellationAlpha, 1);
  assert.equal(s.starAlpha, 1);
});

test('labels appear at p>=0.92 and the sky is interactive only at p=1', () => {
  assert.equal(ascentState(0.91).labelsOn, false);
  assert.equal(ascentState(0.92).labelsOn, true);
  assert.equal(ascentState(0.999).skyInteractive, false);
  assert.equal(ascentState(1).skyInteractive, true);
});

test('monotonic star alpha', () => {
  let prev = -1;
  for (let i = 0; i <= 100; i++) {
    const a = ascentState(i / 100).starAlpha;
    assert.ok(a >= prev, `starAlpha dropped at p=${i / 100}`);
    prev = a;
  }
});

test('ground exits (p=0.40) before the thin-air haze peaks (p=0.55)', () => {
  assert.equal(ascentState(0.4).groundY, 1);
  assert.ok(ascentState(0.39).groundY < 1);
  let best = 0, at = 0;
  for (let i = 0; i <= 100; i++) {
    const h = ascentState(i / 100).haze;
    if (h > best) { best = h; at = i / 100; }
  }
  assert.ok(Math.abs(at - 0.55) <= 0.02, `haze peaks near 0.55, got ${at}`);
  assert.ok(at >= 0.45, 'haze peaks after the ground is gone');
});

test('ground stays on screen through the early ascent and never moves back up', () => {
  assert.ok(ascentState(0.2).groundY < 0.3, 'billboard is still mostly in view at p=0.2');
  let prev = -1;
  for (let i = 0; i <= 100; i++) {
    const g = ascentState(i / 100).groundY;
    assert.ok(g >= prev);
    prev = g;
  }
});

test('the planet limb is flat and hidden at p=0, curves as p grows, drops and exits at p=1', () => {
  const a = ascentState(0), z = ascentState(1);
  assert.equal(a.limbAlpha, 0);
  assert.equal(a.farAlpha, 1);
  assert.ok(a.limbR >= 30, 'flat at ground level');
  assert.equal(z.limbAlpha, 0);
  assert.ok(z.limbY >= 1.2, 'limb is below the bottom edge at p=1');
  let r = Infinity, y = 0;
  for (let i = 0; i <= 100; i++) {
    const s = ascentState(i / 100);
    assert.ok(s.limbR <= r + 1e-9, 'curvature radius never grows');
    assert.ok(s.limbY >= y - 1e-9, 'limb only drops');
    r = s.limbR; y = s.limbY;
  }
  const mid = ascentState(0.55);
  assert.equal(mid.limbAlpha, 1);
  assert.ok(mid.limbGlow > 0.8 && mid.limbY < 1, 'limb and its glow are on screen mid-ascent');
  assert.equal(ascentState(0.5).farAlpha, 0, 'flat far layer has handed over');
});

test('every ground layer is gone (moved off and opacity 0) at the p where the limb first shows', () => {
  let first = -1;
  for (let i = 0; i <= 1000; i++) {
    const p = i / 1000, s = ascentState(p);
    if (s.limbAlpha > 0) {
      if (first < 0) first = p;
      assert.equal(s.groundY, 1, `near ground still moving at p=${p}`);
      assert.equal(s.groundAlpha, 0, `near ground still visible at p=${p}`);
      assert.equal(s.farAlpha, 0, `skyline and trees still visible at p=${p}`);
      assert.equal(s.glow, 0, `horizon glow still visible at p=${p}`);
    }
  }
  assert.ok(first > 0 && first < 0.6, `limb shows mid-ascent, first at ${first}`);
  assert.equal(ascentState(0).groundAlpha, 1);
});

test('atmospheric clouds and stratospheric veil bridge the ground exit into a gently curving limb', () => {
  const a = ascentState(0), handoff = ascentState(0.4), z = ascentState(1);
  assert.equal(a.cloudAlpha, 0);
  assert.equal(a.atmoVeil, 0);
  assert.equal(a.flareAlpha, 0);
  assert.equal(z.cloudAlpha, 0);
  assert.equal(z.atmoVeil, 0);
  assert.equal(z.flareAlpha, 0);
  assert.ok(handoff.cloudAlpha > 0.7 && handoff.atmoVeil > 0.8, 'clouds and airglow bridge are active right across the ground-to-limb handoff');
  assert.ok(handoff.limbR >= 10, `limb starts nearly flat at handoff (got ${handoff.limbR}) before curving into a sphere`);
  assert.ok(ascentState(0.75).limbR < 2, 'limb curves into a clear planetary arc in orbit');
  assert.equal(handoff.flareAlpha, 0, 'sunrise flare waits until after the limb begins emerging');
  assert.ok(ascentState(0.62).flareAlpha > 0.9, 'sunrise flare blooms once clear of the atmosphere');
});

test('from Earth the constellation lines are dimmed and brighten as the ascent begins; stars are not', () => {
  assert.ok(Math.abs(ascentState(0).lineAlpha - 0.6) < 1e-9);
  assert.equal(ascentState(0.3).lineAlpha, 1);
  let prev = 0;
  for (let i = 0; i <= 100; i++) {
    const a = ascentState(i / 100).lineAlpha;
    assert.ok(a >= prev, `lineAlpha dropped at p=${i / 100}`);
    prev = a;
  }
});

test('sky stops are hex colours, never daylight blue, and settle to the void', () => {
  const hex = /^#[0-9a-f]{6}$/;
  for (const p of [0, 0.25, 0.45, 0.5, 0.6, 0.75, 1]) {
    const { skyStops } = ascentState(p);
    assert.equal(skyStops.length, 4);
    skyStops.forEach((c) => {
      assert.match(c, hex);
      if (p >= 0.45) assert.ok(parseInt(c.slice(5, 7), 16) <= 0x60, `${c} too bright blue at p=${p}`);
    });
  }
  assert.deepEqual(ascentState(1).skyStops, ['#04060d', '#04060d', '#04060d', '#04060d']);
});

test('clamps out of range', () => {
  assert.deepEqual(ascentState(-5), ascentState(0));
  assert.deepEqual(ascentState(7), ascentState(1));
  assert.deepEqual(ascentState(NaN), ascentState(0));
});

test('stepProgress eases toward the target, caps speed and lands exactly', () => {
  let p = 0;
  const first = stepProgress(p, 1, 16);
  assert.ok(first > 0 && first <= 16 / 1500 + 1e-9, 'speed is capped');
  for (let i = 0; i < 400; i++) p = stepProgress(p, 1, 16);
  assert.equal(p, 1);
  p = 1;
  for (let i = 0; i < 400; i++) p = stepProgress(p, 0, 16);
  assert.equal(p, 0);
  assert.equal(stepProgress(0.5, 0.5, 16), 0.5);
});

test('ascentState keys reach the CSS variables that use them (static wiring check, no DOM)', () => {
  const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
  const keys = Object.keys(ascentState(0));
  const wires = [
    ['earth/scene.js', 'earth/earth.css', '--g', 'groundY'],
    ['earth/scene.js', 'earth/earth.css', '--ga', 'groundAlpha'],
    ['earth/scene.js', 'earth/earth.css', '--glow', 'glow'],
    ['earth/scene.js', 'earth/earth.css', '--far', 'farAlpha'],
    ['sky/sky.js', 'sky/sky.css', '--cst-a', 'constellationAlpha'],
    ['sky/sky.js', 'sky/sky.css', '--cst-line', 'lineAlpha'],
  ];
  for (const [js, css, v, key] of wires) {
    assert.ok(keys.includes(key), `${key} is an ascentState key`);
    assert.match(read(js), new RegExp(String.raw`setProperty\('${v}',[^)\n]*\.${key}\b`), `${js} sets ${v} from ${key}`);
    assert.match(read(css), new RegExp(String.raw`var\(${v}[,)]`), `${css} uses var(${v})`);
  }
});

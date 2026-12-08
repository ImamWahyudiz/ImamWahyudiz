import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ascentState, stepProgress } from '../src/earth/ascent.js';

test('p=0 shows ground and no labels', () => {
  const s = ascentState(0);
  assert.equal(s.groundY, 0);
  assert.equal(s.glow, 1);
  assert.equal(s.haze, 0);
  assert.equal(s.labelsOn, false);
  assert.equal(s.skyInteractive, false);
  assert.ok(s.constellationAlpha > 0 && s.constellationAlpha < 0.5, 'silhouettes are faint');
});

test('p=1 sky interactive with labels', () => {
  const s = ascentState(1);
  assert.equal(s.groundY, 1);
  assert.equal(s.haze, 0);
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

test('ground exits before haze peak', () => {
  assert.equal(ascentState(0.55).groundY, 1);
  assert.ok(ascentState(0.54).groundY < 1);
  let best = 0, at = 0;
  for (let i = 0; i <= 100; i++) {
    const h = ascentState(i / 100).haze;
    if (h > best) { best = h; at = i / 100; }
  }
  assert.ok(Math.abs(at - 0.6) <= 0.02, `haze peaks near 0.6, got ${at}`);
  assert.ok(at >= 0.55, 'haze peaks after the ground is gone');
});

test('ground never moves back up as p grows', () => {
  let prev = -1;
  for (let i = 0; i <= 100; i++) {
    const g = ascentState(i / 100).groundY;
    assert.ok(g >= prev);
    prev = g;
  }
});

test('sky stops are hex colours and settle to the void', () => {
  const hex = /^#[0-9a-f]{6}$/;
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    const { skyStops } = ascentState(p);
    assert.equal(skyStops.length, 4);
    skyStops.forEach((c) => assert.match(c, hex));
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

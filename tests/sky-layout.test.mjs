import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutSky, labelBoxes, zoomTransform } from '../src/sky/layout.js';
import { makeSubs } from '../src/sky/subs.js';
import { placeTooltip } from '../src/sky/tooltip.js';
import { profile } from '../src/data/profile.js';
import fs from 'node:fs';

const github = JSON.parse(fs.readFileSync(new URL('../src/data/github.json', import.meta.url), 'utf8'));

const VIEWPORTS = [
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [375, 812],
  [360, 640],
];

const overlap = (a, b, gap = 0) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

// Same strings production uses (real counts), plus the worst case of two-digit counts.
const VARIANTS = [
  ['real', makeSubs(github.stats.merged, profile.projects.length, profile.skills.length)],
  ['worst', makeSubs(99, 99, 99)],
];

for (const [W, H] of VIEWPORTS) for (const [variant, subs] of VARIANTS) {
  const tag = `${W}x${H} ${variant}`;
  const L = layoutSky(W, H, subs);

  test(`constellation boxes do not overlap (${tag})`, () => {
    assert.equal(L.constellations.length, 5);
    const cs = L.constellations;
    for (let i = 0; i < cs.length; i++)
      for (let j = i + 1; j < cs.length; j++)
        assert.ok(!overlap(cs[i].box, cs[j].box), `${cs[i].id} overlaps ${cs[j].id}`);
  });

  test(`label and subtitle boxes do not overlap each other or any star (min 6px gap) (${tag})`, () => {
    const boxes = labelBoxes(L);
    assert.equal(boxes.length, 10);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const own = boxes[i].id === boxes[j].id; // label and its own subtitle are stacked, never touching
        assert.ok(!overlap(boxes[i], boxes[j], own ? 0 : 6), `${boxes[i].id}/${boxes[j].id} text boxes collide`);
      }
    for (const b of boxes)
      for (const c of L.constellations)
        for (const s of c.stars) {
          const sb = { x: s.x - s.r, y: s.y - s.r, w: 2 * s.r, h: 2 * s.r };
          assert.ok(!overlap(b, sb, 6), `${b.id} text too close to a star of ${c.id}`);
        }
  });

  test(`all label boxes are inside the viewport with 12px margin (${tag})`, () => {
    for (const b of labelBoxes(L)) {
      assert.ok(b.x >= 12 && b.y >= 12 && b.x + b.w <= W - 12 && b.y + b.h <= H - 12, `${b.id} outside: ${JSON.stringify(b)}`);
    }
  });

  for (const panelOpen of [true, false]) {
    test(`zoomTransform keeps the zoomed box inside the target area, panelOpen=${panelOpen} (${tag})`, () => {
      const { portrait } = L;
      const panelW = Math.min(560, 0.46 * W);
      const area = portrait
        ? panelOpen
          ? { x: 0, y: 0, w: W, h: 0.38 * H }
          : { x: 0, y: 0, w: W, h: H }
        : panelOpen
          ? { x: 0, y: 0, w: W - panelW, h: H }
          : { x: 0, y: 0, w: W, h: H };
      for (const c of L.constellations) {
        const { tx, ty, s } = zoomTransform(c.box, W, H, { portrait, panelOpen });
        assert.ok(s > 0 && s <= 2.8 + 1e-9, `scale ${s} out of range`);
        const x0 = tx + c.box.x * s, y0 = ty + c.box.y * s;
        const x1 = x0 + c.box.w * s, y1 = y0 + c.box.h * s;
        const eps = 1e-6;
        assert.ok(
          x0 >= area.x - eps && y0 >= area.y - eps && x1 <= area.x + area.w + eps && y1 <= area.y + area.h + eps,
          `${c.id} zoomed box [${x0.toFixed(0)},${y0.toFixed(0)},${x1.toFixed(0)},${y1.toFixed(0)}] outside area`
        );
      }
    });
  }
}

test('portrait puts Contributions in the upper half and gives it the largest box', () => {
  for (const [W, H] of [[768, 1024], [375, 812], [360, 640]]) {
    const L = layoutSky(W, H, makeSubs(99, 99, 99));
    const o = L.constellations.find((c) => c.id === 'contributions');
    assert.ok(o.box.y + o.box.h / 2 < H / 2, `${W}x${H}: Contributions not in upper half`);
    for (const c of L.constellations) assert.ok(o.box.w * o.box.h >= c.box.w * c.box.h, `${c.id} larger than Contributions`);
  }
});

test('portrait threshold matches the CSS at exactly 0.9', () => {
  assert.equal(layoutSky(900, 1000).portrait, true);
  assert.equal(layoutSky(901, 1000).portrait, false);
});

test('portrait switches on narrow or tall viewports only', () => {
  assert.equal(layoutSky(1440, 900).portrait, false);
  assert.equal(layoutSky(1024, 768).portrait, false);
  assert.equal(layoutSky(768, 1024).portrait, true);
  assert.equal(layoutSky(700, 400).portrait, true);
});

test('zoomTransform caps the scale at 2.8', () => {
  const tiny = { x: 100, y: 100, w: 10, h: 10 };
  assert.equal(zoomTransform(tiny, 1440, 900, { portrait: false, panelOpen: true }).s, 2.8);
});

const VP = { W: 1440, H: 900 };
const SIZE = { w: 240, h: 100 };

test('placeTooltip prefers right of star', () => {
  const r = placeTooltip({ x: 400, y: 400 }, SIZE, VP);
  assert.equal(r.side, 'right-above');
  assert.ok(r.x > 400 && r.y + SIZE.h < 400);
});

test('placeTooltip flips left near right edge', () => {
  const r = placeTooltip({ x: 1400, y: 400 }, SIZE, VP);
  assert.ok(r.x + SIZE.w < 1400 && r.x >= 8 && r.x + SIZE.w <= VP.W - 8, JSON.stringify(r));
});

test('placeTooltip flips below near top edge', () => {
  const r = placeTooltip({ x: 400, y: 40 }, SIZE, VP);
  assert.ok(r.y > 40 && r.y >= 8, JSON.stringify(r));
});

test('placeTooltip never overlaps avoid rect', () => {
  const avoid = { x: 880, y: 0, w: 560, h: 900 };
  for (let x = 20; x < avoid.x; x += 20) // stars always sit left of the open panel
    for (let y = 20; y <= 880; y += 40) {
      const r = placeTooltip({ x, y }, SIZE, VP, avoid);
      const hit = r.x < avoid.x + avoid.w && avoid.x < r.x + SIZE.w && r.y < avoid.y + avoid.h && avoid.y < r.y + SIZE.h;
      assert.ok(!hit, `star ${x},${y} -> ${JSON.stringify(r)} overlaps the panel`);
      assert.ok(r.x >= 8 && r.y >= 8 && r.x + SIZE.w <= VP.W - 8 && r.y + SIZE.h <= VP.H - 8, `outside viewport for ${x},${y}`);
    }
});

test('placeTooltip last resort stays inside the viewport even when avoid covers it', () => {
  for (const avoid of [{ x: 0, y: 0, w: 1440, h: 900 }, { x: 100, y: 60, w: 1300, h: 840 }]) {
    const r = placeTooltip({ x: 700, y: 450 }, SIZE, VP, avoid);
    assert.ok(r.x >= 8 && r.y >= 8 && r.x + SIZE.w <= VP.W - 8 && r.y + SIZE.h <= VP.H - 8, JSON.stringify(r));
  }
});

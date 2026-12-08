import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutNodes } from '../src/lib/layout.js';

const radius = [100, 170];

test('returns count points', () => {
  for (let n = 1; n <= 8; n++) assert.equal(layoutNodes(n, { radius }).length, n);
});

test('count 0 returns []', () => {
  assert.deepEqual(layoutNodes(0, { radius }), []);
});

test('deterministic for same input', () => {
  assert.deepEqual(layoutNodes(6, { radius }), layoutNodes(6, { radius }));
});

test('min pairwise distance > 0.35*inner radius for 1..8 nodes', () => {
  for (let n = 2; n <= 8; n++) {
    const pts = layoutNodes(n, { radius });
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        assert.ok(d > 0.35 * radius[0], `n=${n} pair ${i},${j} distance ${d}`);
      }
  }
});

test('ring 0 holds up to 4 nodes, overflow goes to ring 1', () => {
  assert.deepEqual(layoutNodes(4, { radius }).map((p) => p.ring), [0, 0, 0, 0]);
  assert.deepEqual(layoutNodes(6, { radius }).map((p) => p.ring), [0, 0, 0, 0, 1, 1]);
  const [p] = layoutNodes(1, { radius });
  assert.ok(Math.abs(Math.hypot(p.x, p.y) - 100) < 1e-9);
});

test('real radii: min pairwise distance exceeds max node diameter for 1..8 nodes', async () => {
  const { RADII, MAX_NODE } = await import('../src/components/Constellation.js');
  for (let n = 2; n <= 8; n++) {
    const pts = layoutNodes(n, { radius: RADII });
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        assert.ok(d > MAX_NODE, `n=${n} pair ${i},${j} distance ${d.toFixed(1)} <= ${MAX_NODE}`);
      }
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sectionIdFromHash } from '../src/sky/route.js';

test('known section hashes resolve to their id, with or without the slash', () => {
  assert.equal(sectionIdFromHash('#/projects'), 'projects');
  assert.equal(sectionIdFromHash('#hackweek'), 'hackweek');
});

test('empty, old v1 anchors and junk are not sections', () => {
  for (const h of ['', '#', '#/', '#about', '#/stats', '#/projects/x', '#/__proto__', '#/constructor']) assert.equal(sectionIdFromHash(h), null, h);
});

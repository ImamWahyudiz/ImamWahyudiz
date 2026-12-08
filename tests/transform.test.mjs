import { test } from 'node:test';
import assert from 'node:assert/strict';
import transformMod from '../scripts/lib/transform.cjs';

const { transformPRs } = transformMod;
const opts = {
  self: 'ImamWahyudiz',
  denylist: ['kubernetes-sigs/contributor-playground'],
  hackweekRepo: 'ImamWahyudiz/docbuild-llms-eval',
};
const pr = (repo, state, n, closedAt = '2026-01-0' + n + 'T00:00:00Z') => ({
  repository: { nameWithOwner: repo },
  title: `PR ${n}`,
  state,
  url: `https://github.com/${repo}/pull/${n}`,
  createdAt: '2025-12-01T00:00:00Z',
  closedAt: state === 'open' ? null : closedAt,
});

test('counts merged and open, drops closed', () => {
  const r = transformPRs(
    [pr('a/x', 'merged', 1), pr('a/x', 'open', 2), pr('a/x', 'closed', 3)],
    opts,
  );
  assert.deepEqual(r.stats, { merged: 1, open: 1, orgs: 1 });
  assert.equal(r.orgs[0].prs.length, 2);
  assert.equal(r.orgs[0].prs[0].state, 'merged');
});

test('excludes own repos except hackweek bucket', () => {
  const r = transformPRs(
    [
      pr('ImamWahyudiz/other', 'merged', 1),
      pr('ImamWahyudiz/docbuild-llms-eval', 'merged', 2),
      pr('ImamWahyudiz/docbuild-llms-eval', 'closed', 3),
    ],
    opts,
  );
  assert.deepEqual(r.stats, { merged: 0, open: 0, orgs: 0 });
  assert.equal(r.hackweek.mergedCount, 1);
  assert.equal(r.hackweek.prs.length, 1);
});

test('applies denylist', () => {
  const r = transformPRs([pr('kubernetes-sigs/contributor-playground', 'merged', 1)], opts);
  assert.equal(r.orgs.length, 0);
  assert.equal(r.stats.merged, 0);
});

test('sorts orgs by merged desc', () => {
  const r = transformPRs(
    [pr('b/x', 'merged', 1), pr('c/x', 'merged', 2), pr('c/y', 'merged', 3), pr('a/x', 'open', 4)],
    opts,
  );
  assert.deepEqual(r.orgs.map((o) => o.name), ['c', 'b', 'a']);
  assert.equal(r.orgs[2].merged, 0);
  assert.equal(r.orgs[2].open, 1);
});

test('empty input yields zero stats', () => {
  const r = transformPRs([], opts);
  assert.deepEqual(r, {
    orgs: [],
    collab: [],
    hackweek: { prs: [], mergedCount: 0 },
    stats: { merged: 0, open: 0, orgs: 0 },
  });
});

test('collab owners go to collab bucket and are excluded from stats', () => {
  const r = transformPRs(
    [pr('indahcodee/x', 'merged', 1), pr('IndahCodee/y', 'open', 2), pr('a/x', 'merged', 3)],
    { ...opts, collab: ['IndahCodee'] },
  );
  assert.deepEqual(r.stats, { merged: 1, open: 0, orgs: 1 });
  assert.deepEqual(r.orgs.map((o) => o.name), ['a']);
  assert.equal(r.collab.length, 1);
  assert.equal(r.collab[0].merged, 1);
  assert.equal(r.collab[0].open, 1);
  assert.equal(r.collab[0].prs.length, 2);
});

test('self match is case-insensitive', () => {
  const r = transformPRs([pr('imamwahyudiz/docbuild-llms-eval', 'merged', 1)], opts);
  assert.equal(r.hackweek.mergedCount, 1);
  assert.equal(r.orgs.length, 0);
});

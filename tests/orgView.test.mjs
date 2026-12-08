import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prItem, orgSummary } from '../src/lib/orgView.js';

test('prItem escapes title, repo, url and state', () => {
  const html = prItem({
    title: '<img src=x onerror=alert(1)>',
    repo: 'a/<b>',
    url: 'https://x.test/"><script>',
    state: 'merged"><i>'
  });
  assert.ok(!html.includes('<img'));
  assert.ok(!html.includes('<script'));
  assert.ok(!html.includes('<b>'));
  assert.ok(!html.includes('<i>'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});

test('orgSummary omits open when zero', () => {
  assert.equal(orgSummary({ merged: 3, open: 0 }), '3 merged');
  assert.equal(orgSummary({ merged: 1, open: 2 }), '1 merged · 2 open');
});

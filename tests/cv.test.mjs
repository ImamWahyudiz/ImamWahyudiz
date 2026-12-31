import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CV_DOCS, resolveCvLang } from '../src/data/cv.js';
import { renderCvSheet } from '../src/cv/render.js';

test('resolveCvLang defaults to en and accepts id case-insensitively', () => {
  assert.equal(resolveCvLang(''), 'en');
  assert.equal(resolveCvLang('?lang=en'), 'en');
  assert.equal(resolveCvLang('?lang=id'), 'id');
  assert.equal(resolveCvLang('?lang=ID'), 'id');
  assert.equal(resolveCvLang('?lang=fr'), 'en');
});

test('renderCvSheet renders EN and ID sections and links', () => {
  const en = renderCvSheet('en');
  assert.match(en, /OPEN SOURCE EXPERIENCE/);
  assert.match(en, /href="https:\/\/github\.com\/openSUSE\/docbuild\/pull\/833"/);
  assert.match(en, /lang="en"/);

  const id = renderCvSheet('id');
  assert.match(id, /PENGALAMAN OPEN SOURCE/);
  assert.match(id, /Koordinator Humas di tahun kedua\./);
  assert.match(id, /lang="id"/);
});

test('renderCvSheet escapes hostile strings', () => {
  const hostileDocs = {
    ...CV_DOCS,
    en: { ...CV_DOCS.en, profile: '<img src=x onerror=alert(1)>' },
  };
  const html = renderCvSheet('en', hostileDocs);
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
});

test('billboard photo and CV PDFs exist and billboard CV link opens viewer without download', () => {
  assert.ok(existsSync(new URL('../public/billboard-photo.webp', import.meta.url)));
  assert.ok(existsSync(new URL('../public/cv/Imam_Wahyudi_CV_EN.pdf', import.meta.url)));
  assert.ok(existsSync(new URL('../public/cv/Imam_Wahyudi_CV_ID.pdf', import.meta.url)));

  const scene = readFileSync(new URL('../src/earth/scene.js', import.meta.url), 'utf8');
  const cvLink = scene.match(/<a class="board__cv"[^>]*>CV<\/a>/);
  assert.ok(cvLink, 'billboard renders CV link');
  assert.doesNotMatch(cvLink[0], /\bdownload\b/i, 'billboard CV link must not auto-download');
  assert.match(cvLink[0], /href="\.\/cv\.html"/);
});

import '../index.css';
import './cv.css';
import { CV_DOCS, resolveCvLang } from '../data/cv.js';
import { renderCvSheet } from './render.js';

const ARR_L = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M12.5 8H3.5M7.5 4l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DL_ICO = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 2.5v7.5m0 0-3-3m3 3 3-3M3 12.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function mountCv(root) {
  let lang = resolveCvLang(location.search);

  root.innerHTML = `
    <div class="cv-shell">
      <header class="cv-bar">
        <a class="cv-back" href="./">${ARR_L}<span class="cv-back__txt"></span></a>
        <div class="cv-lang" role="group" aria-label="CV Language">
          <button class="cv-lang__btn" type="button" data-lang="en" aria-pressed="false">EN</button>
          <button class="cv-lang__btn" type="button" data-lang="id" aria-pressed="false">ID</button>
        </div>
        <a class="cv-dl" href="" download="">${DL_ICO}<span class="cv-dl__txt"></span></a>
      </header>
      <main class="cv-stage"></main>
    </div>`;

  const backTxt = root.querySelector('.cv-back__txt');
  const dlLink = root.querySelector('.cv-dl');
  const dlTxt = root.querySelector('.cv-dl__txt');
  const langBtns = [...root.querySelectorAll('.cv-lang__btn')];
  const stage = root.querySelector('.cv-stage');

  function sync() {
    const doc = CV_DOCS[lang];
    document.documentElement.lang = doc.lang;
    document.title = doc.pageTitle;
    backTxt.textContent = doc.backLabel;
    dlLink.href = doc.pdfHref;
    dlLink.setAttribute('download', doc.pdfFilename);
    dlTxt.textContent = doc.downloadLabel;
    for (const btn of langBtns) {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    stage.innerHTML = renderCvSheet(lang);
  }

  for (const btn of langBtns) {
    btn.addEventListener('click', () => {
      const next = btn.dataset.lang;
      if (next === lang || !CV_DOCS[next]) return;
      lang = next;
      const url = new URL(location.href);
      if (lang === 'en') url.searchParams.delete('lang');
      else url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
      sync();
    });
  }

  sync();
}

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('cv-app');
  if (app) mountCv(app);
});

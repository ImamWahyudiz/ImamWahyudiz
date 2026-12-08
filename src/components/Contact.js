import { esc } from '../lib/esc.js';
import { EXT } from './panel.js';

export function renderContact({ profile }) {
  const { email, github, linkedin } = profile.socials;
  const link = (n, href, name, detail, ext = true) => `
    <li class="row" data-item="${n}">
      <a class="row-link" href="${esc(href)}"${ext ? ` ${EXT}` : ''}><span>${esc(name)}</span><span class="row__meta">${esc(detail)}</span></a>
    </li>`;
  return {
    eyebrow: 'Get in touch',
    title: 'Contact',
    lead: 'Mentoring a Google Summer of Code project or hiring interns? I would like to hear from you. Email is the fastest way to reach me.',
    itemsHtml: `<ol class="rows">${link(0, `mailto:${email}`, 'Email', email, false)}${link(1, github, 'GitHub', profile.handle)}${link(2, linkedin, 'LinkedIn', profile.name)}</ol>`,
  };
}

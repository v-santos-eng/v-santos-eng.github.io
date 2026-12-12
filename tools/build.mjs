// Writes every page in Portuguese and English from src/. Run: npm run build. `--check` fails if a page is out of date.
// In src/, Portuguese is the text and English sits next to it in data-en, data-en-label (aria-label) and data-en-href.
import fs from 'node:fs';
import path from 'node:path';
import { pages } from '../src/pages.mjs';

const SITE = 'https://v-santos-eng.github.io/';
const read = (f) => fs.readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const check = process.argv.includes('--check');
let stale = 0;

function localise(html, lang) {
  const en = lang === 'en';
  html = html
    .replace(/<(\w+)([^<>]*?) data-en="([^"]*)"([^<>]*)>(.*?)<\/\1>/g, (_, tag, a, text, b, pt) => `<${tag}${a}${b}>${en ? text : pt}</${tag}>`)
    .replace(/aria-label="([^"]*)" data-en-label="([^"]*)"/g, (_, pt, text) => `aria-label="${en ? text : pt}"`)
    .replace(/href="([^"]*)" data-en-href="([^"]*)"/g, (_, pt, to) => `href="${en ? to : pt}"`);
  return html;
}

for (const page of pages) {
  for (const lang of ['pt', 'en']) {
    const own = page[lang], other = page[lang === 'pt' ? 'en' : 'pt'];
    const root = '../'.repeat(own.path.split('/').length - 1);
    const vars = {
      lang: lang === 'pt' ? 'pt-BR' : 'en',
      locale: lang === 'pt' ? 'pt_BR' : 'en_US',
      title: esc(own.title), description: esc(own.description),
      shareTitle: esc(own.shareTitle ?? own.title), shareText: esc(own.shareText ?? own.description),
      shareImage: `${SITE}assets/${lang === 'pt' ? 'og-vs.jpg' : 'og-en.jpg'}`,
      shareAlt: lang === 'pt' ? 'Vinícius Santos. Faço operação complicada rodar como se fosse simples.' : 'Vinícius Santos. I make complicated operations run like simple ones.',
      url: SITE + own.path, ptUrl: SITE + page.pt.path, enUrl: SITE + page.en.path,
      root, home: (root + (lang === 'pt' ? '' : 'en/')) || './',
      portraitAlt: lang === 'pt' ? 'Retrato de Vinícius Santos' : 'Portrait of Vinícius Santos',
      ptHref: lang === 'pt' ? '#main' : root + other.path || './',
      enHref: lang === 'en' ? '#main' : root + other.path,
      ptCurrent: lang === 'pt' ? ' aria-current="true"' : '', enCurrent: lang === 'en' ? ' aria-current="true"' : '',
    };
    let html = read('src/layout.html').replace('{{body}}', () => read(`src/${page.src}`));
    html = html.replace(/\{\{> ([\w./-]+)\}\}/g, (_, f) => read(`src/${f}`).trimEnd());
    html = html.replace(/\{\{(\w+)\}\}/g, (all, k) => { if (!(k in vars)) throw new Error(`${page.src}: unknown ${all}`); return vars[k]; });
    html = localise(html, lang);
    const left = html.match(/data-en\b[^>]*|\{\{[^}]*/);
    if (left) throw new Error(`${page.src} (${lang}): not translated: ${left[0]}`);
    const file = path.join(own.path, 'index.html');
    if (check) {
      if (!fs.existsSync(file) || read(file) !== html) { stale++; console.error(`out of date: ${file}. Run: npm run build`); }
    } else {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
    }
  }
}
if (stale) process.exit(1);
console.log(`${pages.length * 2} pages ${check ? 'up to date' : 'written'}`);

import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { pages } from '../src/pages.mjs';

const SITE = 'https://v-santos-eng.github.io/';
const all = pages.flatMap((p) => [{ lang: 'pt-BR', ...p.pt, other: p.en.path }, { lang: 'en', ...p.en, other: p.pt.path }]);
const still = { reducedMotion: 'reduce' };
const opened = (page) => page.$$eval('.panel', (a) => a.map((p) => +p.classList.contains('open')).join(''));

for (const own of all) {
  test.describe(`/${own.path}`, () => {
    test('loads cleanly, in its language, with working links', async ({ page, request }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('response', (r) => r.url().startsWith('http://127') && r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
      await page.goto('/' + own.path);
      await expect(page.locator('html')).toHaveAttribute('lang', own.lang);
      await expect(page).toHaveTitle(own.title);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', SITE + own.path);
      await expect(page.locator(`link[hreflang="${own.lang === 'en' ? 'pt-BR' : 'en'}"]`)).toHaveAttribute('href', SITE + own.other);
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', SITE + (own.lang === 'en' ? own.other : own.path));
      await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', own.lang === 'en' ? /I make complicated/ : /Faço operação complicada/);
      const image = await page.getAttribute('meta[property="og:image"]', 'content');
      expect(image).toBe(SITE + (own.lang === 'en' ? 'assets/og-en.jpg' : 'assets/og-vs.jpg'));
      const local = await page.$$eval('a[href], link[rel~=icon], link[rel=apple-touch-icon]', (a) => a.map((e) => e.href));
      for (const url of new Set([image.replace(SITE, 'http://127.0.0.1:8200/'), ...local])) {
        if (!url.startsWith('http://127')) continue;
        const { pathname, hash } = new URL(url);
        const reply = await request.get(pathname);
        expect(reply.status(), url).toBe(200);
        if (hash) expect(await reply.text(), url).toContain(`id="${hash.slice(1)}"`);
      }
      expect(errors).toEqual([]);
    });

    test('the language links lead to the same page in the other language', async ({ page }) => {
      await page.goto('/' + own.path);
      await expect(page.locator('.lang [aria-current]')).toHaveText(own.lang === 'en' ? 'EN' : 'PT');
      await page.click(`.lang a[lang="${own.lang === 'en' ? 'pt-BR' : 'en'}"]`);
      await expect(page).toHaveURL('/' + own.other);
    });

    test('nothing overflows from 320 to 2560 px', async ({ page }) => {
      await page.emulateMedia(still);
      await page.goto('/' + own.path);
      await page.evaluate(() => Promise.all(['400 16px Figtree', '700 16px Figtree', '400 16px "JetBrains Mono"'].map((f) => document.fonts.load(f))));
      await page.$$eval('details', (d) => d.forEach((e) => { e.open = true; }));
      for (const width of [320, 375, 414, 768, 1023, 1024, 1280, 1440, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        const out = await page.evaluate(() => {
          const bad = document.documentElement.scrollWidth > innerWidth ? ['page'] : [];
          // Every visible text must end inside its card, or inside the page. The CSV and table samples scroll on purpose.
          const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) {
            const e = walk.currentNode.parentElement;
            if (!walk.currentNode.data.trim() || e.closest('.sr, .scroller, pre, .marquee, script') || !e.checkVisibility({ visibilityProperty: true })) continue;
            const r = document.createRange();
            r.selectNodeContents(walk.currentNode);
            const box = (e.closest('.panel, .case, .badge, .show') ?? document.documentElement).getBoundingClientRect();
            for (const q of r.getClientRects()) if (q.right > box.right + 1) bad.push(walk.currentNode.data.trim().slice(0, 30));
          }
          for (const a of document.querySelectorAll('.top a')) if (a.offsetHeight > 50) bad.push('header wraps');
          return [...new Set(bad)];
        });
        expect(out, `at ${width} px`).toEqual([]);
      }
    });

    for (const colorScheme of ['light', 'dark']) {
      test(`accessible, ${colorScheme}`, async ({ page, browserName }) => {
        test.skip(browserName !== 'chromium', 'same rules in every engine');
        await page.emulateMedia({ ...still, colorScheme });
        for (const width of [1440, 375]) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto('/' + own.path);
          const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
          expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`), `at ${width} px`).toEqual([]);
        }
      });
    }

    test('text uses the two typefaces of the site and is never under 13 px', async ({ page }) => {
      await page.emulateMedia(still);
      await page.goto('/' + own.path);
      await page.evaluate(() => document.fonts.ready);
      const odd = await page.evaluate(() => {
        const out = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const e = walk.currentNode.parentElement;
          if (!walk.currentNode.data.trim() || e.closest('script, .sr')) continue;
          const s = getComputedStyle(e);
          if (!/^"?(Figtree|JetBrains Mono)/.test(s.fontFamily) || parseFloat(s.fontSize) < 12.9) out.push(`${walk.currentNode.data.trim()} ${s.fontFamily} ${s.fontSize}`);
        }
        return out;
      });
      expect(odd).toEqual([]);
    });
  });
}

test('the first visit is in Portuguese, even in an English browser or with an old saved choice', async ({ browser }) => {
  const page = await (await browser.newContext({ locale: 'en-US' })).newPage();
  await page.addInitScript(() => localStorage.setItem('lang', 'en'));
  await page.goto('http://127.0.0.1:8200/');
  await expect(page.locator('.claim')).toHaveText('Faço operação complicada rodar como se fosse simples.');
});

test('every card opens its project, and the projects link to each other in a loop', async ({ page }) => {
  for (const start of ['/', '/en/']) {
    await page.goto(start);
    const cards = await page.$$eval('.case .go a:first-child', (a) => a.map((e) => e.href));
    expect(new Set(cards).size).toBe(4);
    for (const url of cards) expect(new URL(url).pathname).toMatch(start === '/' ? /^\/projetos\// : /^\/en\/projects\//);
    await page.goto(cards[0]);
    const seen = [];
    for (let i = 0; i < 4; i++) { seen.push(page.url()); await page.goto(await page.$eval('.next a', (e) => e.href)); }
    expect(seen.sort()).toEqual(cards.sort());
  }
});

test('visits are counted once per page by a pinned script, without cookies, and never from a local copy', async ({ page, context }) => {
  const sent = [];
  page.on('request', (r) => r.url().includes('goatcounter.com') && sent.push(r.url()));
  for (const { path } of all) {
    await page.goto('/' + path);
    const tag = page.locator('script[data-goatcounter]');
    await expect(tag).toHaveCount(1);
    await expect(tag).toHaveAttribute('data-goatcounter', 'https://vinicius020.goatcounter.com/count');
    await expect(tag).toHaveAttribute('integrity', /^sha384-/);
  }
  expect(sent).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test('every illustration says it is one', async ({ page }) => {
  for (const { path } of all) {
    await page.goto('/' + path);
    for (const text of await page.$$eval('figure', (a) => a.map((f) => f.querySelector('figcaption')?.textContent ?? ''))) expect(text, path).toMatch(/ilustra|fictíci|inventad|desenhad|illustrat|invented|drawn/i);
  }
});

test('portrait: shown with a description, and no camera or location data in the file', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.portrait');
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((e) => e.naturalWidth)).toBe(640);
  await expect(img).toHaveAttribute('alt', /Vinícius Santos/);
  const file = fs.readFileSync('assets/portrait.webp').toString('latin1');
  expect(file).not.toMatch(/Exif|EXIF|XMP /);
});

test('panels open by hover and by keyboard', async ({ page }) => {
  await page.goto('/');
  await page.locator('.panels').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.hover('.p2');
  await expect.poll(() => opened(page)).toBe('010');
  await page.focus('.p3 button');
  await page.keyboard.press('Enter');
  await expect.poll(() => opened(page)).toBe('001');
});

test('on a phone the panels toggle by tap', async ({ browser, browserName }) => {
  const page = await (await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, ...(browserName !== 'firefox' && { isMobile: true }) })).newPage();
  await page.goto('http://127.0.0.1:8200/');
  await page.locator('.p2 button').tap();
  await expect.poll(() => opened(page)).toBe('010');
  await page.locator('.p2 button').tap();
  await expect.poll(() => opened(page)).toBe('000');
});

test('copy button copies the address, on the home page and on a project', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard');
  const page = await (await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })).newPage();
  for (const path of ['', 'en/projects/exports/']) {
    await page.goto('http://127.0.0.1:8200/' + path);
    await page.evaluate(() => navigator.clipboard.writeText(''));
    await page.locator('.copy').click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('vinicius020@gmail.com');
  }
});

test('header logo draws itself when the home page opens', async ({ page }) => {
  for (const home of ['/', '/en/']) {
    await page.goto(home);
    const ends = await page.evaluate(() => document.querySelector('.home').getAnimations({ subtree: true }).map((a) => a.effect.getComputedTiming().endTime));
    expect(ends.length).toBeGreaterThan(0);
    expect(Math.max(...ends)).toBeLessThanOrEqual(1500);
  }
  await page.goto('/projetos/embalagem/');
  expect(await page.evaluate(() => document.querySelector('.home').getAnimations({ subtree: true }).length)).toBe(0);
});

test('reduced motion: everything is visible and nothing moves', async ({ page }) => {
  await page.emulateMedia(still);
  for (const path of ['/', '/en/', '/projetos/simulacao/', '/projetos/entregas/']) {
    await page.goto(path);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    expect(await page.$$eval('main *', (a) => a.filter((e) => e.style.opacity === '0').length)).toBe(0);
  }
});

test('works without script and without the CDN', async ({ browser }) => {
  const noScript = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await noScript.goto('http://127.0.0.1:8200/');
  await expect(noScript.locator('#front3 p').first()).toBeVisible();
  await noScript.click('.lang a[lang=en]');
  await expect(noScript.locator('.claim')).toHaveText('I make complicated operations run like simple ones.');
  const noCdn = await (await browser.newContext()).newPage();
  await noCdn.route(/jsdelivr|googleapis|gstatic/, (r) => r.abort());
  await noCdn.goto('http://127.0.0.1:8200/');
  await noCdn.waitForTimeout(400);
  expect(await noCdn.$$eval('main *', (a) => a.filter((e) => e.style.opacity === '0').length)).toBe(0);
});

test('on a phone, flow lines never hurt the contrast of the header', async ({ page }) => {
  test.slow(); // reads dozens of screenshots pixel by pixel
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: '.top a { transition: none !important } .top a, .top a * { color: transparent !important }' });
  const links = await page.$$eval('.top nav a, .lang a', (a) => a.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
  // The dimmest header text is #c9d0db. Look at the real pixels behind each link, over several moments of the animation.
  let worst = 21;
  for (let i = 0; i < 12; i++) {
    for (const clip of links) {
      const shot = (await page.screenshot({ clip })).toString('base64');
      worst = Math.min(worst, await page.evaluate(async (data) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + data;
        await img.decode();
        const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d');
        c.drawImage(img, 0, 0);
        const d = c.getImageData(0, 0, img.width, img.height).data;
        const lum = (r, g, b) => [r, g, b].map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, k) => s + v * [.2126, .7152, .0722][k], 0);
        let top = 0;
        for (let k = 0; k < d.length; k += 4) top = Math.max(top, lum(d[k], d[k + 1], d[k + 2]));
        return (lum(201, 208, 219) + .05) / (top + .05);
      }, shot));
    }
    await page.waitForTimeout(250);
  }
  expect(worst).toBeGreaterThanOrEqual(4.5);
});

test('icons and logo files are intact', async () => {
  const size = (b) => [b.readUInt32BE(16), b.readUInt32BE(20)].join('x');
  expect(size(fs.readFileSync('assets/apple-touch-icon.png'))).toBe('180x180');
  expect(size(fs.readFileSync('assets/icon-512.png'))).toBe('512x512');
  const ico = fs.readFileSync('favicon.ico');
  expect([0, 1, 2].map((i) => ico[6 + 16 * i])).toEqual([16, 32, 48]);
  const line = / d="([^"]+)"/.exec(fs.readFileSync('brand/logo.svg', 'utf8'))[1];
  for (const f of ['brand/logo-light.svg', 'brand/logo-mono.svg', 'brand/logo-animated.svg', 'brand/concepts/1-traco-continuo.svg', 'assets/favicon.svg', 'src/layout.html', 'index.html']) expect(fs.readFileSync(f, 'utf8'), f).toContain(line);
});

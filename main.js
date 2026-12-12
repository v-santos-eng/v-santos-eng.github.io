// English lives in the markup; Portuguese sits next to it in data-pt / data-pt-label.
const swaps = [
  ...[...document.querySelectorAll('[data-pt]')].map((el) => {
    const key = el.tagName === 'META' ? 'content' : 'innerHTML';
    return { el, key, en: el[key], pt: el.dataset.pt };
  }),
  ...[...document.querySelectorAll('[data-pt-label]')].map((el) => (
    { el, key: 'ariaLabel', en: el.ariaLabel, pt: el.dataset.ptLabel })),
];
const buttons = document.querySelectorAll('[data-lang]');

function setLang(lang) {
  const pt = lang === 'pt-BR';
  document.documentElement.lang = pt ? 'pt-BR' : 'en';
  for (const s of swaps) s.el[s.key] = pt ? s.pt : s.en;
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
}

let saved = null;
try { saved = localStorage.getItem('lang'); } catch { /* storage blocked: stay in English */ }
setLang(saved === 'pt-BR' ? 'pt-BR' : 'en');
document.querySelector('.lang').hidden = false;

for (const b of buttons) {
  b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    try { localStorage.setItem('lang', b.dataset.lang); } catch { /* choice lasts for this visit only */ }
  });
}

// Only what starts below the fold is hidden, so nothing flashes and no-JS readers see everything.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.remove('waiting');
      seen.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  for (const el of document.querySelectorAll('h2, .fronts li, .cases article, .path li, .edu')) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('reveal', 'waiting');
    seen.observe(el);
  }
}

const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const $ = (q, root = document) => root.querySelector(q);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
document.documentElement.classList.add('js');

// ---------- Language. Portuguese lives in the markup; English sits next to it in data-en / data-en-label.
const swaps = [
  ...$$('[data-en]').map((el) => {
    const key = el.tagName === 'META' ? 'content' : 'innerHTML';
    return { el, key, pt: el[key], en: el.dataset.en };
  }),
  ...$$('[data-en-label]').map((el) => ({ el, key: 'ariaLabel', pt: el.ariaLabel, en: el.dataset.enLabel })),
];
const langButtons = $$('[data-lang]');

function setLang(lang) {
  const pt = lang === 'pt-BR';
  document.documentElement.lang = pt ? 'pt-BR' : 'en';
  for (const s of swaps) s.el[s.key] = pt ? s.pt : s.en;
  for (const b of langButtons) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  window.ScrollTrigger?.refresh(); // text length changed, so trigger positions did too
}

let saved = null;
try { saved = localStorage.getItem('lang'); } catch { /* storage blocked: stay in Portuguese */ }
setLang(saved === 'en' ? 'en' : 'pt-BR');
$('.lang').hidden = false;
for (const b of langButtons) {
  b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    try { localStorage.setItem('lang', b.dataset.lang); } catch { /* choice lasts for this visit only */ }
  });
}

// ---------- Hero: trajectories that start tangled, converge, and leave in order.
function flow(canvas) {
  const ctx = canvas.getContext('2d');
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ptr = { x: -1e4, y: 0, tx: -1e4, ty: 0 };
  let W = 0, H = 0, small, lines, steps, pulses, t = 12, age = still ? 9 : 0, last = 0, raf = 0, visible = true;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === W && Math.abs(h - H) < 90) return; // mobile URL bar: not worth a rebuild
    W = w; H = h; small = W < 768;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = small ? 30 : 76;
    steps = small ? 30 : 52;
    lines = Array.from({ length: n }, (_, i) => ({
      lane: (i / (n - 1)) * 2 - 1,
      from: Math.random() * 2 - 1,
      p: Math.random() * 6.28,
      tone: i % 6 === 2 ? 1 : i % 8 === 5 ? 2 : 0,
    }));
    pulses = Array.from({ length: small ? 9 : 24 }, (_, i) => ({
      l: lines[(i * 7) % n], u: Math.random(), v: .07 + Math.random() * .1, rgb: i % 3 === 2 ? '170,202,255' : '221,245,119',
    }));
    draw();
  }

  function y(l, u) {
    const order = smooth(0, .62, u);
    const centre = H * ((small ? .3 : .36) + .05 * Math.sin(u * 3.2 + t * .18));
    const wild = l.from * H * .36 + H * .09 * Math.sin(u * 5 + l.p + t * .4) + H * .045 * Math.sin(u * 12 - t * .6 + l.p * 2);
    const lane = l.lane * H * (.025 + .23 * smooth(.6, 1.05, u));
    const py = centre + wild * (1 - order) + lane * order;
    const dx = u * W - ptr.x, dy = py - ptr.y;
    return py + dy * .55 * Math.exp(-(dx * dx + dy * dy) / 26000);
  }

  function trace(l, a, b, n) {
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n;
      if (i) ctx.lineTo(u * W, y(l, u)); else ctx.moveTo(u * W, y(l, u));
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const reach = 1.02 * (1 - (1 - Math.min(1, age / 1.5)) ** 3);
    ['190,208,235', '210,242,74', '141,185,255'].forEach((rgb, tone) => {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, `rgba(${rgb},${tone ? .16 : .07})`);
      g.addColorStop(.6, `rgba(${rgb},${tone ? .75 : .34})`);
      g.addColorStop(1, `rgba(${rgb},${tone ? .5 : .2})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = tone ? 1.3 : .9;
      ctx.beginPath();
      for (const l of lines) if (l.tone === tone) trace(l, 0, reach, steps);
      ctx.stroke();
    });
    ctx.lineCap = 'round';
    for (const p of pulses) {
      if (p.u > reach) continue;
      const tail = .03 + .09 * smooth(.2, .7, p.u), glow = .3 + .7 * smooth(.1, .5, p.u); // dimmer where the text sits
      ctx.strokeStyle = `rgba(${p.rgb},${.95 * glow})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); trace(p.l, Math.max(0, p.u - tail), p.u, 8); ctx.stroke();
      ctx.fillStyle = `rgba(${p.rgb},${.2 * glow})`;
      ctx.beginPath(); ctx.arc(p.u * W, y(p.l, p.u), 5, 0, 7); ctx.fill();
    }
  }

  function frame(now) {
    const dt = Math.min(.05, Math.max(0, now - last) / 1000);
    last = now; t += dt; age += dt;
    ptr.x += (ptr.tx - ptr.x) * .08; ptr.y += (ptr.ty - ptr.y) * .08;
    for (const p of pulses) {
      p.u += p.v * (.8 + 2.4 * smooth(.15, .7, p.u)) * dt; // material speeds up as the flow converges
      if (p.u > 1.1) { p.u = 0; p.l = lines[Math.floor(Math.random() * lines.length)]; }
    }
    draw();
    raf = requestAnimationFrame(frame);
  }

  function toggle() {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function aim(x, y) {
    ptr.tx = x; ptr.ty = y;
    if (ptr.x < -5e3) { ptr.x = x; ptr.y = y; }
  }

  resize();
  addEventListener('resize', resize);
  if (still) return;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle(); }).observe(canvas);
  document.addEventListener('visibilitychange', toggle);
  if (mouse) {
    addEventListener('pointermove', (e) => {
      if (!visible) return;
      const r = canvas.getBoundingClientRect();
      aim(e.clientX - r.left, e.clientY - r.top);
    }, { passive: true });
  } else {
    // ponytail: tilt works where it needs no prompt (Android). iOS asks for permission, so there the flow runs on its own.
    const limit = (v) => Math.max(-40, Math.min(40, v));
    addEventListener('deviceorientation', (e) => {
      if (e.gamma != null) aim(W * (.5 + limit(e.gamma) / 80), H * (.3 + limit(e.beta - 45) / 160));
    });
  }
}
flow($('.flow'));

// ---------- What I do: hover opens on desktop, tap toggles on mobile.
const panels = $$('.panel');
const wide = matchMedia('(min-width: 64rem)');
function open(target) {
  for (const p of panels) {
    p.classList.toggle('open', p === target);
    $('button', p).setAttribute('aria-expanded', String(p === target));
  }
}
open(panels[0]);
for (const p of panels) {
  if (mouse) p.addEventListener('pointerenter', () => wide.matches && open(p));
  $('button', p).addEventListener('click', () => open(!wide.matches && p.classList.contains('open') ? null : p));
}

// ---------- Cards: tilt, and a border glow that follows the pointer.
if (mouse) {
  for (const c of $$('.case')) {
    const set = (k, v) => c.style.setProperty(k, v);
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      set('--mx', `${x * 100}%`); set('--my', `${y * 100}%`);
      set('--rx', `${(.5 - y) * 5}deg`); set('--ry', `${(x - .5) * 5}deg`);
    });
    c.addEventListener('pointerleave', () => { set('--rx', '0deg'); set('--ry', '0deg'); });
  }
}

// ---------- Copy email
const copy = $('.copy');
copy.hidden = false;
copy.addEventListener('click', async () => {
  const link = $('.mail a'), status = $('.contact [role=status]');
  try {
    await navigator.clipboard.writeText(link.textContent);
    copy.classList.add('ok');
    status.textContent = $('.done', copy).textContent;
    setTimeout(() => { copy.classList.remove('ok'); status.textContent = ''; }, 2000);
  } catch {
    getSelection().selectAllChildren(link); // clipboard blocked: leave the address selected to copy by hand
  }
});

// ---------- Scroll motion. Runs after the CDN scripts; if they fail, the page stays still and complete.
document.addEventListener('DOMContentLoaded', () => {
  if (still || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'expo.out', duration: .7 });

  if (window.Lenis) {
    const lenis = new Lenis({ anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((s) => lenis.raf(s * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Only what starts below the fold is hidden, so nothing already on screen flashes.
  function reveal(query, y) {
    const list = $$(query).filter((el) => el.getBoundingClientRect().top > innerHeight);
    if (!list.length) return;
    gsap.set(list, { opacity: 0, y });
    ScrollTrigger.batch(list, {
      start: `top-=${y} 90%`, once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, stagger: .08, clearProps: 'transform,opacity' }),
    });
  }
  reveal('h2, .work-head p, .path li > *, .mail, .copy', 48);
  reveal('.panel, .badge', 72);
  reveal('.case > *', 36); // the card itself keeps its transform free for the tilt

  // Layers leave the hero at different speeds.
  const leave = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero .wrap', { yPercent: -14, ease: 'none', scrollTrigger: leave });
  gsap.to('.flow', { yPercent: 16, ease: 'none', scrollTrigger: leave });

  // The line draws itself and lights each step as it arrives.
  gsap.from('.rail span', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '.track', start: 'top 62%', end: 'bottom 62%', scrub: true } });
  for (const li of $$('.path li')) {
    li.classList.add('off');
    ScrollTrigger.create({ trigger: li, start: 'top 60%', onEnter: () => li.classList.remove('off'), onLeaveBack: () => li.classList.add('off') });
  }

  // Only real figures count up; today there is one.
  ScrollTrigger.create({
    trigger: '.case.b dt:last-of-type', start: 'top 85%', once: true,
    onEnter: () => {
      const n = $('[data-count]'), end = Number(n.textContent), s = { v: 0 };
      gsap.to(s, { v: end, duration: 1.1, ease: 'power3.out', onUpdate: () => { n.textContent = Math.round(s.v); } });
    },
  });

  if (mouse) {
    const follow = (el, duration) => ['x', 'y'].map((axis) => gsap.quickTo(el, axis, { duration, ease: 'power3' }));
    const ring = document.createElement('div');
    ring.className = 'cursor';
    ring.hidden = true;
    document.body.append(ring);
    const [x, y] = follow(ring, .35);
    addEventListener('pointermove', (e) => {
      ring.hidden = false;
      x(e.clientX); y(e.clientY);
      ring.classList.toggle('big', !!e.target.closest?.('a, button'));
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { ring.hidden = true; });

    const [bx, by] = follow(copy, .5);
    copy.addEventListener('pointermove', (e) => {
      const r = copy.getBoundingClientRect();
      bx((e.clientX - r.left - r.width / 2) * .35); by((e.clientY - r.top - r.height / 2) * .35);
    });
    copy.addEventListener('pointerleave', () => { bx(0); by(0); });
  }
  document.fonts.ready.then(() => ScrollTrigger.refresh());
});

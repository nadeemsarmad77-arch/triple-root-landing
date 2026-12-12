/* Triple Root Coffee landing page: page logic, motion engine, EN/AR switch */
{
  // every buy button goes to the product page on the Luqmani Herbs store
  const SHOP = 'https://luqmaniherbs.com/product/triple-root-coffee/';
  // pack buttons: WooCommerce adds that exact variation to the cart and opens checkout
  const CHECKOUT = 'https://luqmaniherbs.com/checkout/?add-to-cart=';
  for (const a of document.querySelectorAll('a.wa')) a.href = a.dataset.var ? CHECKOUT + a.dataset.var + '&quantity=1' : SHOP;
  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
  // ===== HERO 3D ORBIT: sachets burst out of the box, orbit in 3D, react to mouse + scroll =====
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.getElementById('stage'), world = document.getElementById('world'),
        core = document.getElementById('core'), hero = document.getElementById('top');
  const cards = [...document.querySelectorAll('#ring .s3d')];
  const dust = document.getElementById('dust'), dctx = dust && dust.getContext('2d');
  const track = document.getElementById('mtrack'), strip = track && track.parentElement;
  let heroH = 800, heroVis = true, stripVis = false, sprite = null;
  let W = 400, mx = 0, my = 0, tmx = 0, tmy = 0, spin = 0, mpos = 0, last = performance.now(), t0 = last, parts = [];
  const N = cards.length;
  const easeBack = k => { const c = 1.5; k = Math.min(1, Math.max(0, k)); return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const size = () => {
    W = stage.clientWidth; heroH = hero.offsetHeight;
    const sw = W * 0.14;
    for (const c of cards) { const cd = c.firstElementChild; cd.style.width = sw + 'px'; cd.style.height = (sw * 560 / 440) + 'px'; }
    if (dust) {
      const dpr = 1; dust.width = hero.clientWidth * dpr; dust.height = hero.clientHeight * dpr; dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: Math.min(60, Math.round(hero.clientWidth / 22)) }, () => ({ x: Math.random() * hero.clientWidth, y: Math.random() * hero.clientHeight, r: .6 + Math.random() * 1.8, s: 8 + Math.random() * 26, ph: Math.random() * 6.28, dx: (Math.random() - .5) * 10 }));
    }
  };
  // one pre-drawn glow sprite instead of shadowBlur on every particle, every frame
  sprite = document.createElement('canvas'); sprite.width = sprite.height = 24;
  { const g = sprite.getContext('2d'), gr = g.createRadialGradient(12, 12, 0, 12, 12, 12);
    gr.addColorStop(0, 'rgba(255,236,180,1)'); gr.addColorStop(.25, 'rgba(246,210,130,.9)'); gr.addColorStop(1, 'rgba(246,200,110,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 24, 24); }
  addEventListener('resize', size); size();
  const vis = new IntersectionObserver(es => { for (const e of es) { if (e.target === hero) heroVis = e.isIntersecting; else stripVis = e.isIntersecting; } });
  vis.observe(hero); if (strip) vis.observe(strip);
  addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma != null) { tmx = Math.max(-1, Math.min(1, e.gamma / 30)); tmy = Math.max(-1, Math.min(1, (e.beta - 40) / 30)); } }, { passive: true });

  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000), t = (now - t0) / 1000; last = now;
    const lp = window.lpScroll || { v: 0, dir: 1 };
    const s = Math.min(1, Math.max(0, scrollY / heroH)), heroOn = heroVis && !document.hidden;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    if (heroOn) {
      spin += dt * (7 + Math.max(-10, Math.min(10, lp.v * 0.4)));                       // scrolling down speeds it up, scrolling up spins it back
      // orbit projected in JS: depth, perspective size and front/back order are computed here,
      // and the browser only gets flat 2D transforms, so every pixel stays sharp on retina screens
      const R = W * 0.5 * (1 + s * 0.35), F = 1300;
      const tilt = (24 - my * 5 + s * 12) * Math.PI / 180, roll = -8 * Math.PI / 180, cr = Math.cos(roll), sr = Math.sin(roll);
      for (let i = 0; i < N; i++) {
        const k = reduce ? 1 : easeBack((t - 0.6 - i * 0.14) / 1.8);  // burst out of the box on load
        const th = (spin + i * (360 / N) + mx * 10) * Math.PI / 180, r = R * Math.max(0, k);
        const x = Math.sin(th) * r, z = Math.cos(th) * r;            // z > 0: in front of the box
        const y0 = z * Math.sin(tilt) + Math.sin(t * .8 + i * 1.7) * W * 0.02 * k - (1 - Math.min(1, k)) * W * .12;
        const p = F / (F - z * Math.cos(tilt));                        // perspective: nearer = bigger
        const X = (x * cr - y0 * sr) * p, Y = (x * sr + y0 * cr) * p;
        const sc = p * (0.6 + 0.4 * Math.max(0, k)), sway = Math.cos(t * .7 + i) * .06;
        const c = cards[i];
        c.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${(Math.sin(t * .6 + i) * 6).toFixed(2)}deg) scale(${(sc * (1 - Math.abs(sway))).toFixed(3)},${sc.toFixed(3)})`;
        c.style.zIndex = z > 0 ? 3 : 1;
        c.style.opacity = (0.72 + 0.28 * (z / (R || 1) + 1) / 2).toFixed(3);
      }
      core.style.transform = `translate(-50%,-50%) translateY(${(Math.sin(t * .7) * W * 0.014 - s * W * 0.06).toFixed(1)}px) rotate(${(mx * 1.5).toFixed(2)}deg) scale(${(1 - s * 0.14).toFixed(3)})`;
      if (dctx) {
        const w = hero.clientWidth, h = hero.clientHeight; dctx.clearRect(0, 0, w, h);
        for (const p of parts) {
          p.y -= p.s * dt * .6; p.x += p.dx * dt + mx * 0.3;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; } if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
          const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + p.ph));
          const d = p.r * 6; dctx.globalAlpha = a; dctx.drawImage(sprite, p.x - d / 2, p.y - d / 2, d, d);
        }
        dctx.globalAlpha = 1;
      }
    }
    // marquee follows scroll direction, faster while scrolling
    if (track) {
      if (stripVis) {
        mpos -= lp.dir * dt * (1.1 + Math.min(2.5, Math.abs(lp.v) * 0.08));
        if (mpos <= -50) mpos += 50; if (mpos > 0) mpos -= 50;
        track.style.transform = `translateX(${mpos.toFixed(3)}%)`;
      }
    }
    if (!reduce) requestAnimationFrame(frame);
  };
  // the handwritten script font is only used below the first screen: load it after the page is up
  const addFont = (fam, file, d) => { try { const f = new FontFace(fam, 'url(fonts/' + file + '.woff2)', Object.assign({ display: 'swap' }, d)); f.load().then(x => document.fonts.add(x)).catch(() => {}); } catch (e) {} };
  let arExtras = false;
  window.lpArabicFonts = () => { if (arExtras) return; arExtras = true;
    addFont('Aref Ruqaa', 'aref-ruqaa-arabic-400-normal', { unicodeRange: 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC' });
    addFont('Amiri', 'amiri-latin-700-normal', { weight: '700', unicodeRange: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' }); };
  const lateFont = () => { addFont('Great Vibes', 'great-vibes-latin-400-normal', {}); if (document.documentElement.lang === 'ar') window.lpArabicFonts(); };
  const later = () => setTimeout(() => ('requestIdleCallback' in window) ? requestIdleCallback(lateFont, { timeout: 2000 }) : lateFont(), 1500);
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });

  // start the 3D loop once the page has painted, so it never competes with first load
  const go = () => { last = t0 = performance.now(); if (reduce) frame(t0 + 5000); else requestAnimationFrame(frame); };
  const idle = f => ('requestIdleCallback' in window) ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 120);
  if (document.readyState === 'complete') idle(go); else addEventListener('load', () => idle(go), { once: true });

  // "why choose us" seals, drawn as gold SVG medallions
  {
    const icon = {
      lab: '<path d="M88 66h24M92 66v22l-18 34a8 8 0 0 0 7 12h38a8 8 0 0 0 7-12l-18-34V66" fill="none" stroke="url(#sg1)" stroke-width="5" stroke-linejoin="round"/><path d="M80 112h40" stroke="url(#sg1)" stroke-width="5"/><circle cx="94" cy="122" r="4" fill="#f6d98f"/><circle cx="106" cy="118" r="3" fill="#f6d98f"/>',
      leaf: '<path d="M70 128c40 4 64-22 62-64-42 0-66 24-62 64Zm0 0 40-40" fill="none" stroke="url(#sg1)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
      shield: '<path d="M100 62 72 72v24c0 22 12 34 28 40 16-6 28-18 28-40V72Z" fill="none" stroke="url(#sg1)" stroke-width="5" stroke-linejoin="round"/><path d="m88 100 9 9 17-19" fill="none" stroke="#f6d98f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
      crown: '<path d="M70 122h60l6-44-22 18-14-28-14 28-22-18Z" fill="none" stroke="url(#sg1)" stroke-width="5" stroke-linejoin="round"/><path d="M72 132h56" stroke="url(#sg1)" stroke-width="5" stroke-linecap="round"/>',
      iso: t => '<text x="100" y="98" text-anchor="middle" font-family="Playfair Display,serif" font-weight="700" font-size="30" fill="url(#sg1)">ISO</text><text x="100" y="124" text-anchor="middle" font-family="Jost,sans-serif" font-weight="600" font-size="19" fill="#f6d98f">' + t + '</text>'
    };
    const data = [
      ['lab', 'LAB TESTED · NATURAL 100% · ', 'Lab tested', 'Natural blend, tested for quality.'],
      ['leaf', '100% NATURAL · PURITY GUARANTEED · ', '100% natural', 'Purity guaranteed, or your money back.*'],
      ['shield', 'MONEY BACK · GUARANTEED · ', 'Money-back guarantee', 'Order with complete confidence.*'],
      ['crown', 'PREMIUM QUALITY · GUARANTEED · ', 'Premium quality', 'Guaranteed by Luqmani Herbs.'],
      ['iso:9001', 'CERTIFIED · QUALITY MANAGEMENT · ', 'ISO 9001:2015', 'Certified quality management.'],
      ['iso:22000', 'CERTIFIED · FOOD SAFETY · ', 'ISO 22000:2018', 'Certified food safety management.']
    ];
    let scallop = '';
    for (let i = 0; i < 64; i++) { const a = i * Math.PI / 32, r = i % 2 ? 90 : 97; scallop += (i ? 'L' : 'M') + (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 + r * Math.sin(a)).toFixed(1); }
    const box = document.getElementById('seals');
    box.innerHTML = data.map(([ic, rim, h, p], i) => {
      const [k, v] = ic.split(':'), mid = k === 'iso' ? icon.iso(v) : icon[k];
      return '<div class="seal-card" data-reveal="rise"><div class="sealw" style="--sd:' + (i * .6) + 's"><svg viewBox="0 0 200 200" aria-hidden="true">' +
        '<defs><linearGradient id="sg' + (i ? i + 1 : 1) + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c6"/><stop offset=".5" stop-color="#e3b04b"/><stop offset="1" stop-color="#8f5f17"/></linearGradient><path id="sp' + i + '" d="M100 100m-70 0a70 70 0 1 1 140 0a70 70 0 1 1-140 0"/></defs>' +
        '<path d="' + scallop + 'Z" fill="url(#sg1)"/><circle cx="100" cy="100" r="84" fill="#120b07"/><circle cx="100" cy="100" r="80" fill="none" stroke="#e3b04b" stroke-width="1.5"/><circle cx="100" cy="100" r="56" fill="none" stroke="#e3b04b" stroke-opacity=".5" stroke-width="1"/>' +
        '<g class="rim"><text font-family="Jost,sans-serif" font-weight="600" font-size="12.5" letter-spacing="2.2" fill="#f6d98f"><textPath href="#sp' + i + '">' + rim + rim.split(' · ')[0] + ' · </textPath></text></g>' + mid +
        '</svg></div><h3>' + h + '</h3><p>' + p + '</p></div>';
    }).join('');
  }

  // coverflow: auto-advances every 4s, pauses on hover/focus/touch
  {
    const cf = document.getElementById('cf'), figs = [...cf.querySelectorAll('figure')], dots = document.getElementById('cfDots'), n = figs.length;
    let cur = 0, paused = false;
    dots.innerHTML = figs.map(() => '<i></i>').join('');
    const draw = () => figs.forEach((f, i) => {
      let o = i - cur; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
      f.style.setProperty('--o', o); f.style.setProperty('--ao', Math.abs(o)); dots.children[i].classList.toggle('on', i === cur);
      f.setAttribute('aria-hidden', o !== 0);
    });
    const go = d => { cur = (cur + d + n) % n; draw(); };
    document.getElementById('cfPrev').onclick = () => go(-1); document.getElementById('cfNext').onclick = () => go(1);
    figs.forEach((f, i) => f.addEventListener('click', () => { cur = i; draw(); }));
    cf.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    ['pointerenter', 'focusin', 'touchstart'].forEach(ev => cf.addEventListener(ev, () => paused = true, { passive: true }));
    ['pointerleave', 'focusout'].forEach(ev => cf.addEventListener(ev, () => paused = false));
    if (!reduce) setInterval(() => { if (!paused && !document.hidden) go(1); }, 4000);
    draw();
  }

  // stopwatch ticks
  const g = document.getElementById('ticks');
  if (g) {
    let s = '';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 124 : 132, r2 = 142;
      s += '<line x1="' + (200 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (214 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (200 + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (214 - r2 * Math.cos(a)).toFixed(1) + '" stroke="' + (big ? '#f6d98f' : '#8f6a33') + '" stroke-width="' + (big ? 4 : 2) + '" stroke-linecap="round"/>';
    }
    g.innerHTML = s;
  }
}
;
/* motion.js: injected by scripts/build.py at the MOTION_JS placeholder inside the last script tag, wrapped in its own { } block.
   Drives: scroll reveals (+ stagger), split headlines, parallax, mouse tilt,
   count-up numbers, scroll progress, nav state, sticky mobile CTA, carousels. */
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // split headline words: <h1 data-split>Words here</h1>
  for (const h of $$('[data-split]')) {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.textContent = '';
    words.forEach((w, i) => {
      const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true');
      const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i);
      o.append(s); h.append(o, ' ');
    });
  }

  // stagger: data-stagger="0.08" on a parent gives its [data-reveal] children rising delays
  for (const p of $$('[data-stagger]')) {
    const step = parseFloat(p.dataset.stagger) || 0.08;
    $$('[data-reveal]', p).forEach((c, i) => c.style.setProperty('--d', (i * step).toFixed(2) + 's'));
  }

  // reveals. <html data-reveal-repeat> replays them every time an element re-enters, scrolling down OR up.
  const repeat = document.documentElement.hasAttribute('data-reveal-repeat');
  const revealObs = new IntersectionObserver(es => {
    for (const e of es) {
      if (e.isIntersecting) { e.target.classList.add('in'); if (!repeat) revealObs.unobserve(e.target); }
      else if (repeat) e.target.classList.remove('in');
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
  for (const el of $$('[data-reveal],[data-split]')) reduce ? el.classList.add('in') : revealObs.observe(el);

  // count-up: <span data-count="4.9" data-dec="1">0</span>  (only for REAL numbers the user gave)
  const countObs = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      const el = e.target, end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, t0 = performance.now(), dur = 1600;
      countObs.unobserve(el);
      const tick = t => { const k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 3)); el.textContent = v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(tick); };
      reduce ? (el.textContent = end.toLocaleString(undefined, { minimumFractionDigits: dec })) : requestAnimationFrame(tick);
    }
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  // scroll-scrubbed: [data-scrub] gets --p = 0 as it enters at the bottom -> 1 as it leaves at the top.
  // Use it in CSS, e.g. rotate: calc(var(--p) * 360deg). Runs both ways, every time.
  // window.lpScroll = {y, v (smoothed px/frame), dir (1 down / -1 up)}; --v on <html> is v clamped to -1..1.
  const scrubs = $$('[data-scrub]'), root = document.documentElement;
  const lp = window.lpScroll = { y: scrollY, v: 0, dir: 1 };
  let raw = 0, settling = false;
  const settle = () => {
    lp.v = lp.v * 0.86 + raw * 0.14; raw *= 0.5;
    root.style.setProperty('--v', Math.max(-1, Math.min(1, lp.v / 40)).toFixed(3));
    if (Math.abs(lp.v) > 0.05 || Math.abs(raw) > 0.05) requestAnimationFrame(settle); else { lp.v = 0; root.style.setProperty('--v', 0); settling = false; }
  };
  const scrubAll = () => {
    const vh = innerHeight;
    for (const el of scrubs) { const r = el.getBoundingClientRect(); el.style.setProperty('--p', Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))).toFixed(4)); }
  };
  addEventListener('scroll', () => {
    const d = scrollY - lp.y; lp.y = scrollY; raw += d; if (d) lp.dir = d > 0 ? 1 : -1;
    if (!settling && !reduce) { settling = true; requestAnimationFrame(settle); }
  }, { passive: true });

  // scroll-driven: parallax, progress, nav, sticky CTA
  const par = $$('[data-parallax]'), bar = document.querySelector('.lp-progress'),
        nav = document.querySelector('.lp-nav'), sticky = document.querySelector('.lp-sticky'),
        hero = document.querySelector('[data-hero]');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (sticky && hero) sticky.classList.toggle('show', hero.getBoundingClientRect().bottom < 0);
    scrubAll();
    if (!reduce) for (const el of par) {
      const r = el.getBoundingClientRect(), c = r.top + r.height / 2 - vh / 2;
      el.style.setProperty('--py', (-c * (parseFloat(el.dataset.parallax) || 0.15)).toFixed(1) + 'px');
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();

  // mouse tilt on product images (desktop pointers only)
  if (!reduce && matchMedia('(pointer:fine)').matches) for (const el of $$('[data-tilt]')) {
    const amt = parseFloat(el.dataset.tilt) || 8;
    let off;
    el.addEventListener('pointerenter', () => { clearTimeout(off); el.classList.add('tilting'); });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * amt + 'deg'); el.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * amt + 'deg'); });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); off = setTimeout(() => el.classList.remove('tilting'), 450); });
  }

  // carousels: <div class="car"><div class="car-track">…slides…</div><button data-dir="-1">…</button><button data-dir="1">…</button></div>
  for (const c of $$('.car')) {
    const t = c.querySelector('.car-track'); if (!t) continue;
    const go = d => t.scrollBy({ left: d * t.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
    $$('[data-dir]', c).forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
    t.tabIndex = 0; t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  }

  // smooth anchor scrolling that respects the sticky nav
  for (const a of $$('a[href^="#"]')) a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1), t = id && document.getElementById(id);
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  });
}
;
{
  // EN <-> AR: swaps every text node and label, flips the page to RTL, remembers the choice.
  // Open straight in Arabic with #ar (artifact link) or ?lang=ar (hosted link).
  let AR = null;
  const loadAR = () => AR ? Promise.resolve(AR) : fetch('ar.json').then(r => r.json()).then(j => (AR = j));
  const norm = t => t.replace(/\s+/g, ' ').trim();
  const orig = new Map(), attrs = new Map(), root = document.documentElement, btn = document.getElementById('langBtn');
  const h1 = document.querySelector('h1[data-split]'), h1en = h1 ? h1.getAttribute('aria-label') : '';
  const desc = document.querySelector('meta[name=description]');
  const META = { en: [document.title, desc.content], ar: ['قهوة تريبل روت | لقماني للأعشاب', 'قهوة تريبل روت من لقماني للأعشاب: ماكا السوداء والجينسنغ الكوري وتونكات علي في قهوة محمّصة. توصيل مجاني داخل الإمارات للعلب والعروض.'] };
  const split = (h, text) => {
    h.setAttribute('aria-label', text); h.textContent = '';
    text.split(/\s+/).forEach((w, i) => { const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true'); const sp = document.createElement('span'); sp.textContent = w; sp.style.setProperty('--i', i); o.append(sp); h.append(o, ' '); });
  };
  const applyNow = lang => {
    const ar = lang === 'ar';
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const el = n.parentElement;
      if (!el || el.closest('script,style,[data-split],#langBtn')) continue;
      if (!orig.has(n)) orig.set(n, n.nodeValue);
      const en = orig.get(n), key = norm(en);
      n.nodeValue = ar && AR[key] ? en.replace(key, AR[key]) : en;
    }
    for (const el of document.querySelectorAll('[alt],[aria-label]')) {
      if (el === btn || el === h1) continue;
      let m = attrs.get(el); if (!m) attrs.set(el, m = {});
      for (const a of ['alt', 'aria-label']) {
        if (!el.hasAttribute(a)) continue;
        if (!(a in m)) m[a] = el.getAttribute(a);
        const v = norm(m[a]); el.setAttribute(a, ar && AR[v] ? AR[v] : m[a]);
      }
    }
    if (h1) split(h1, ar ? AR[norm(h1en)] || h1en : h1en);
    root.lang = ar ? 'ar' : 'en'; root.dir = ar ? 'rtl' : 'ltr';
    if (ar && window.lpArabicFonts) window.lpArabicFonts();
    [document.title, desc.content] = META[ar ? 'ar' : 'en'];
    btn.textContent = ar ? 'English' : 'عربي';
    btn.lang = ar ? 'en' : 'ar';
    btn.setAttribute('aria-label', ar ? 'View this page in English' : 'عرض الصفحة بالعربية');
    try { localStorage.setItem('lp-lang', lang); } catch (e) {}
    dispatchEvent(new Event('resize'));
  };
  // the Arabic dictionary (ar.json) is only downloaded when someone asks for Arabic
  const apply = lang => lang === 'ar' ? loadAR().then(() => applyNow('ar')).catch(() => {}) : applyNow('en');
  if (root.dataset.staticLang === 'ar') {
    // ar.html is already translated in the HTML; only the seals (built by script) still need it
    const seals = document.getElementById('seals');
    const run = () => loadAR().then(() => {
      const w = document.createTreeWalker(seals, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const k = norm(n.nodeValue); if (AR[k]) n.nodeValue = n.nodeValue.replace(k, AR[k]); }
    }).catch(() => {});
    if (seals) ('requestIdleCallback' in window) ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 300);
  } else {
    let lang = 'en';
    try { lang = localStorage.getItem('lp-lang') || 'en'; } catch (e) {}
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') lang = q;
    if (location.hash === '#ar' || location.hash === '#en') lang = location.hash.slice(1);
    if (lang === 'ar') apply('ar'); else { try { localStorage.setItem('lp-lang', 'en'); } catch (e) {} }
    btn.addEventListener('click', () => {
      const next = root.lang === 'ar' ? 'en' : 'ar';
      apply(next);
      try { history.replaceState(null, '', '#' + next); } catch (e) {}
    });
    addEventListener('hashchange', () => { const h = location.hash.slice(1); if ((h === 'ar' || h === 'en') && h !== root.lang) apply(h); });
  }
}

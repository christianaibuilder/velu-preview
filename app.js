/* VÉLU rebuild: plain JS, no libraries. Reveals at three-quarters up the screen, a header that reacts,
   one pinned scene driven by scroll progress, the range cards, the lot lookup, the forms, the routine fitter. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header reacts after the first screen */
  const nav = document.getElementById('nav');
  const onScroll = () => { nav.classList.toggle('on', scrollY > 24); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* the menu item of the section on screen is underlined (RA·NUE's one idea he kept; the tick ruler was dropped) */
  const places = [...nav.querySelectorAll('nav a')].map(a => ({ a, el: /^#./.test(a.getAttribute('href')) ? document.getElementById(a.getAttribute('href').slice(1)) : null })).filter(p => p.el);
  const walk = () => {
    const y = scrollY + innerHeight * 0.4; let cur = null;
    places.forEach(p => { if (p.el.offsetTop <= y) cur = p; });
    places.forEach(p => p.a.classList.toggle('on', p === cur));
  };
  addEventListener('scroll', walk, { passive: true }); addEventListener('resize', walk); walk();

  /* reveals: a block fires when its top is three-quarters up the screen, not when it clips the bottom */
  const els = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) els.forEach(e => e.classList.add('revealed'));
  else {
    /* a block with a picture comes in once the picture is ready (12-22, his note: the serum bottle on the home page
       showed itself loading for a split second on a phone) */
    const show = el => {
      const im = el.querySelector('img');
      if (!im || im.complete) { el.classList.add('revealed'); return; }
      im.loading = 'eager';
      const go = () => el.classList.add('revealed');
      (im.decode ? im.decode() : new Promise(r => { im.onload = im.onerror = r; })).then(go, go);
      setTimeout(go, 2500);
    };
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } }),
      { rootMargin: '0px 0px -22% 0px', threshold: 0.01 });
    els.forEach(e => io.observe(e));
    /* what is already on screen when the page opens comes in a beat after it loads (12-21, his note on the serum
       numbers): waiting for a scroll left the bottom of the first screen looking empty */
    setTimeout(() => els.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { show(e); io.unobserve(e); } }), 180);
  }

  /* sticky phone action after the first screen */
  const cta = document.getElementById('stickyCta');
  if (cta) {
    const hero = document.querySelector('.hero, .shero');
    const tick = () => cta.classList.toggle('show', hero && scrollY > hero.offsetTop + hero.offsetHeight - 80);
    addEventListener('scroll', tick, { passive: true }); tick();
  }

  /* the range: one card per compound, each the vial in front of its own box (AI-made from her box photos until real ones) */
  const PRODUCTS = [
    { key: 'reta', name: 'RETA', full: 'Retatrutide', mg: '15 mg', form: 'lyophilised vial', lot: 'VL-2612-01', price: 120, img: 'img/range-reta.webp' },
    { key: 'glow', name: 'GLOW', full: 'TB-500 · BPC-157 · GHK-Cu', mg: '70 mg', form: 'lyophilised vial', lot: 'VL-2612-02', price: 95, img: 'img/range-glow.webp' },
    { key: 'nad', name: 'NAD+', full: 'Nicotinamide adenine dinucleotide', mg: '500 mg', form: 'lyophilised vial', lot: 'VL-2612-04', price: 85, img: 'img/range-nad.webp' },
    { key: 'cjc', name: 'CJC+IPA', full: 'CJC-1295 (no DAC) + ipamorelin', mg: '10 mg', form: 'lyophilised vial', lot: 'VL-2612-03', price: 75, img: 'img/range-cjc.webp' }
  ];
  const vial = p => `<svg class="vb" viewBox="0 0 220 340" aria-hidden="true">
    <ellipse class="ground" cx="110" cy="324" rx="62" ry="8"/>
    <path class="glass" d="M78 92 V66 H142 V92 Q166 100 166 124 V296 Q166 318 144 318 H76 Q54 318 54 296 V124 Q54 100 78 92 Z"/>
    <rect class="cake" x="62" y="262" width="96" height="48" rx="6"/>
    <rect class="crimp" x="68" y="48" width="84" height="22" rx="4"/><rect class="cap" x="76" y="22" width="68" height="30" rx="7"/>
    <rect class="lbl" x="64" y="140" width="92" height="104" rx="4"/>
    <rect class="shine" x="64" y="104" width="12" height="200" rx="6"/>
    <path class="ln" d="M78 92 V66 H142 V92 Q166 100 166 124 V296 Q166 318 144 318 H76 Q54 318 54 296 V124 Q54 100 78 92 Z"/>
    <text x="110" y="166" text-anchor="middle" font-size="11" font-weight="500" letter-spacing="3">VÉLU</text>
    <text x="110" y="190" text-anchor="middle" font-size="${p.name.length > 6 ? 12 : 15}" font-weight="400">${p.name}</text>
    <text x="110" y="208" text-anchor="middle" font-size="11" fill="#5a6678">${p.mg} · ${p.form.split(' ')[0]}</text>
    <text x="110" y="226" text-anchor="middle" font-size="9" fill="#5a6678" letter-spacing="1">LOT ${p.lot}</text>
    <text x="110" y="238" text-anchor="middle" font-size="7" fill="#5a6678" letter-spacing="1">RESEARCH USE ONLY</text></svg>`;
  const cards = document.getElementById('cards');
  if (cards) {
    cards.innerHTML = PRODUCTS.map(p => `<article class="card">
      <div class="vial${p.img ? ' box' : ''}">${p.img ? `<img src="${p.img}" alt="VÉLU ${p.name} vial, ${p.mg}, in front of its box" width="800" height="800" loading="lazy">` : vial(p)}</div>
      <h3>${p.name}</h3>
      <p class="spec">${p.full}<br>${p.mg} per vial · ${p.form}</p>
      <div class="buyrow"><span class="price"><span class="ph" data-fill="price_${p.key}" title="Your price for ${p.name}">$${p.price}</span></span><button class="btn add" type="button" data-add="${p.key}">Add to bag</button></div>
      <div class="ruo"><span>Research use only</span><a class="btn ghost" href="#lot" data-lot="${p.lot}">Lot ${p.lot.slice(-2)}</a></div>
    </article>`).join('');
    cards.addEventListener('click', e => { const a = e.target.closest('[data-lot]'); if (a) { const i = document.getElementById('lotIn'); if (i) i.value = a.dataset.lot; } });
  }

  /* the spinning vial (12-19 evening, his ask): the arrows, a tap on the vial, a swipe or the arrow keys turn it one full
     circle; the next compound's label comes round the front. Only the label moves (the glass, cap and powder are round),
     so the page draws the blank photo and prints the label onto it as a band wrapped round a cylinder. */
  const spinBox = document.getElementById('spin');
  if (spinBox && spinBox.querySelector('canvas').getContext) {
    const cv = spinBox.querySelector('canvas'), cx = cv.getContext('2d'), now = spinBox.querySelector('.spin-now');
    const IW = 648, IH = 1440, CX = 324, R = 321, T0 = 600, T1 = 1212;   /* the photo, the body's centre and radius, the label band */
    const TW = Math.round(2 * Math.PI * R), TH = T1 - T0, MID = TW / 2;  /* the label unrolled: one turn wide */
    let i = PRODUCTS.findIndex(p => p.key === 'nad'), phi = 0, busy = false, base = null;
    const label = p => {
      const c = document.createElement('canvas'); c.width = TW; c.height = TH;
      const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      const y = v => v - T0;
      /* the brand, wide-spaced, drawn letter by letter (canvas letter-spacing is not in every browser) */
      g.fillStyle = '#5d6270'; g.font = '84px VL300'; g.textAlign = 'left';
      const ws = [...'VÉLU'].map(ch => g.measureText(ch).width), gap = 24, all = ws.reduce((a, b) => a + b, 0) + gap * 3;
      let bx = MID - all / 2; [...'VÉLU'].forEach((ch, n) => { g.fillText(ch, bx, y(736)); bx += ws[n] + gap; });
      g.textAlign = 'center';
      /* no seam line at the back: it read as a scratch running down the vial as it turned (his note, 12-22) */
      g.fillStyle = '#7b8090'; g.fillRect(MID - 146, y(787), 292, 6);
      g.fillStyle = '#5c6272'; let fs = 124; g.font = `${fs}px VL600`;
      const w = g.measureText(p.name).width; if (w > 470) { fs = Math.floor(fs * 470 / w); g.font = `${fs}px VL600`; }
      g.fillText(p.name, MID, y(952));
      g.fillStyle = '#26292f'; g.font = '74px VL400'; g.fillText(p.mg, MID, y(1086));
      g.fillStyle = '#2f3238'; g.font = '40px VL400'; g.fillText('For research use only', MID, y(1186));
      return c;
    };
    let tex = null, texNext = null, swapped = false;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(spinBox.clientWidth * d); cv.height = Math.round(spinBox.clientHeight * d); };
    const draw = () => {
      if (!base) return;
      const W = cv.width, H = cv.height, k = Math.min(W / IW, H / IH), ox = (W - IW * k) / 2, oy = (H - IH * k) / 2;
      cx.clearRect(0, 0, W, H); cx.drawImage(base, ox, oy, IW * k, IH * k);
      const t = (swapped ? texNext : tex) || tex; if (!t) return;
      const x0 = Math.ceil(ox + (CX - R) * k), x1 = Math.floor(ox + (CX + R) * k);
      for (let x = x0; x < x1; x++) {
        const s = ((x + 0.5 - ox) / k - CX) / R; if (s <= -0.995 || s >= 0.995) continue;
        const th = Math.asin(s), u = th + phi;
        let tx = ((u / (2 * Math.PI) + 0.5) % 1 + 1) % 1 * TW;
        const sw = Math.min(60, (TW / (2 * Math.PI)) / (R * k) / Math.cos(th));
        if (tx + sw > TW) tx = TW - sw;
        cx.globalAlpha = Math.min(1, Math.cos(th) * 1.6);
        cx.drawImage(t, tx, 0, sw, TH, x, oy + T0 * k, 1, TH * k);
      }
      cx.globalAlpha = 1;
    };
    const say = () => { const p = PRODUCTS[i]; now.innerHTML = `<b>${p.name}</b> <span>${p.mg}</span>`; };
    const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const go = (dir, to) => {
      if (busy || !base) return;
      const n = to != null ? to : (i + dir + PRODUCTS.length) % PRODUCTS.length; if (n === i) return;
      texNext = label(PRODUCTS[n]); swapped = false;
      if (reduce) { i = n; tex = texNext; swapped = false; say(); draw(); return; }
      busy = true; spinBox.classList.add('spinning');
      const start = performance.now(), dur = 1500;
      const step = t => {
        const q = Math.min(1, (t - start) / dur); phi = dir * 2 * Math.PI * ease(q);
        if (!swapped && Math.abs(phi) >= Math.PI) { swapped = true; i = n; say(); }
        draw();
        if (q < 1) requestAnimationFrame(step);
        else { phi = 0; tex = texNext; swapped = false; busy = false; spinBox.classList.remove('spinning'); draw(); }
      };
      requestAnimationFrame(step);
    };
    spinBox.querySelector('.prev').addEventListener('click', () => go(-1));
    spinBox.querySelector('.next').addEventListener('click', () => go(1));
    cv.addEventListener('click', () => go(1));
    let sx = null;
    cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    cv.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 30) go(d < 0 ? 1 : -1); });
    spinBox.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    const img = new Image();
    img.onload = () => {
      base = img;
      const ready = () => { size(); tex = label(PRODUCTS[i]); draw(); spinBox.classList.add('live'); say(); };
      /* fixed-weight files for the label: Google serves Montserrat as one variable font, and Safari draws a variable
         font on a canvas at its thinnest weight, so the label would print hairline-thin on an iPhone */
      if (window.FontFace && document.fonts) {
        Promise.all([300, 400, 600].map(w => new FontFace('VL' + w, `url(fonts/montserrat-${w}.woff2)`).load().then(f => (document.fonts.add(f), f))))
          .then(ready, () => { spinBox.querySelector('.spin-btn.prev').hidden = spinBox.querySelector('.spin-btn.next').hidden = true; });
      } else ready();
    };
    img.src = 'img/vial-hero-blank.webp';
    addEventListener('resize', () => { if (base) { size(); draw(); } });
  }

  /* the pinned scene: progress 0..1 across the tall section, eased in a frame loop, redrawn only when it changes */
  const film = document.getElementById('film');
  if (film) {
    /* t runs -1..0 while the film scrolls into view (the vial rises in), then 0..1 while it is pinned: a frame moves
       from the name to the milligrams to the lot, in step with the three chapters. So the first pinned screen is never empty. */
    const vial = document.getElementById('vialBuild'), mark = document.getElementById('vMark'), tLot = document.getElementById('tLot');
    const chs = film.querySelectorAll('.ch'), bars = [0, 1, 2].map(i => document.getElementById('p' + i));
    const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
    const spots = [[58.2, 10.6, 62], [70.2, 7.5, 45], [82.9, 3.3, 46]]; /* top, height, width in % of the photo: name, mg, lot */
    let target = -1, shown = -2, cur = -1, last = -1;
    const draw = t => {
      const a = Math.max(0, Math.min(1, t + 1)), p = Math.max(0, t);
      vial.style.opacity = seg(a, 0, 0.6); vial.style.transform = `translateY(${(1 - seg(a, 0, 0.85)) * 32}px)`;
      tLot.style.opacity = seg(p, 0.7, 0.82); mark.style.opacity = seg(p, 0, 0.08);
      const ch = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      if (ch !== last) { last = ch; const s = spots[ch]; mark.style.top = s[0] + '%'; mark.style.height = s[1] + '%'; mark.style.width = s[2] + '%'; }
      chs.forEach((c, i) => c.classList.toggle('on', i === ch));
      bars.forEach((b, i) => b.parentNode.parentNode.classList.toggle('on', i === ch));
      bars[0].style.width = seg(p, 0, 0.34) * 100 + '%'; bars[1].style.width = seg(p, 0.34, 0.68) * 100 + '%'; bars[2].style.width = seg(p, 0.68, 1) * 100 + '%';
    };
    const measure = () => { const r = film.getBoundingClientRect(); const span = film.offsetHeight - innerHeight; target = r.top > 0 ? -Math.min(1, r.top / innerHeight) : Math.min(1, -r.top / span); };
    const loop = () => { cur += (target - cur) * (reduce ? 1 : 0.14); if (Math.abs(cur - shown) > 0.0015) { shown = cur; draw(cur); } requestAnimationFrame(loop); };
    addEventListener('scroll', measure, { passive: true }); addEventListener('resize', measure); measure(); cur = target; draw(cur); requestAnimationFrame(loop);
  }

  /* lot lookup: no certificates on file yet, so it says so */
  const lotForm = document.getElementById('lotForm');
  if (lotForm) lotForm.addEventListener('submit', e => {
    e.preventDefault();
    const v = document.getElementById('lotIn').value.trim();
    document.getElementById('lotOut').textContent = v ? `No certificate on file for lot ${v} yet. Certificates are added as each batch is tested.` : 'Type the lot number printed on the vial.';
  });

  /* contact: nowhere to post in this preview; say so, never pretend it was sent */
  const cf = document.getElementById('contactForm');
  if (cf) cf.addEventListener('submit', e => {
    e.preventDefault();
    const ok = cf.name.value.trim() && /.+@.+\..+/.test(cf.email.value) && cf.msg.value.trim();
    document.getElementById('contactMsg').textContent = ok ? 'Preview: the form is wired at launch. For now, email info@velupeptides.com.' : 'Name, a valid email and a question, please.';
  });

  /* serum page: the routine fitter. Tap what you use; the panel draws the morning and the night as steps with the
     serum in its place. Steps that take turns (retinol one night, copper the next) are dashed. */
  const fit = document.getElementById('fitter');
  if (fit) {
    const out = document.getElementById('fitOut');
    const I = {
      cleanse: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 4h8l1 6H9z"/><path d="M8 10h12v11a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z"/><path d="M11.5 16c1.5 1.2 3.5 1.2 5 0"/></svg>',
      cu: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 4c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z"/><path d="M10.5 17a3.5 3.5 0 0 0 2.8 2.8"/></svg>',
      vitc: '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="9"/><path d="M14 5v18M5 14h18M7.6 7.6l12.8 12.8M20.4 7.6L7.6 20.4"/></svg>',
      ret: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M17 4a9 9 0 1 0 7 14.5A8 8 0 0 1 17 4z"/></svg>',
      acid: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 4l8.5 5v10L14 24l-8.5-5V9z"/><path d="M14 10v8M10 14h8"/></svg>',
      moist: '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="5" y="11" width="18" height="12" rx="3"/><path d="M8 11V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/></svg>',
      spf: '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="5"/><path d="M14 3v3M14 22v3M3 14h3M22 14h3M6.2 6.2l2.1 2.1M19.7 19.7l2.1 2.1M6.2 21.8l2.1-2.1M19.7 8.3l2.1-2.1"/></svg>',
      sun: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/></svg>',
      moon: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2a6 6 0 1 0 4 9.5A5.5 5.5 0 0 1 10 2z"/></svg>'
    };
    const S = (icon, name, sub, cls) => `<li class="step ${cls || ''}">${I[icon]}<span>${name}${sub ? `<small>${sub}</small>` : ''}</span></li>`;
    const CL = S('cleanse', 'Cleanse', 'damp skin, pat dry');
    const CU = (sub, cls) => S('cu', 'GHK-Cu serum', sub || '2–3 drops, pressed in', cls || 'cu');
    const MO = S('moist', 'Moisturiser', 'over the serum');
    const SP = S('spf', 'SPF', 'always, in the morning');
    const VC = S('vitc', 'Vitamin C', 'your usual, mornings');
    const RT = S('ret', 'Retinol', 'its nights', 'alt');
    const AC = S('acid', 'Acid or peel', 'its nights', 'alt');
    const CUalt = CU('the other nights', 'cu alt');
    const render = () => {
      const picked = [...fit.querySelectorAll('input:checked')].map(i => i.value).filter(v => v !== 'none');
      const has = k => picked.includes(k);
      let title, why, am, pm, note = '';
      if (!picked.length) {
        title = 'Where it goes'; why = 'Nothing to keep apart. Morning and evening, after cleansing and toning.';
        am = [CL, CU(), MO, SP]; pm = [CL, CU(), MO];
      } else if (has('retinol') || has('acids')) {
        const both = has('retinol') && has('acids');
        title = both ? 'Copper takes its turn' : has('retinol') ? 'Alternate with your retinol' : 'Keep it off acid nights';
        why = both ? 'Retinol, acids and copper never share a night: one of them each night, copper on the nights in between.'
          : has('retinol') ? 'Never in the same step as a retinoid. Copper one night, retinol the next; or copper every morning with retinol at night.'
          : 'Not on the same night as an acid or a peel. Copper the morning after, or on the nights in between.';
        am = [CL, has('vitc') ? VC : CU(), MO, SP];
        pm = [CL, ...(has('retinol') ? [RT] : []), ...(has('acids') ? [AC] : []), CUalt, MO];
        note = 'The dashed steps take turns, one a night, never together.' + (has('acids') ? ' Skip the serum for two days after a stronger peel.' : '') + (has('vitc') ? ' Vitamin C stays in the morning.' : '');
      } else {
        title = 'C in the morning, copper at night'; why = 'Most people keep the two apart. If you want both at once, leave 20 minutes between them.';
        am = [CL, VC, MO, SP]; pm = [CL, CU(), MO];
      }
      out.innerHTML = `<h3>${title}</h3><p class="why">${why}</p>
        <div class="day">
          <div class="half"><h4>${I.sun} Morning</h4><ol>${am.join('')}</ol></div>
          <div class="half"><h4>${I.moon} Night</h4><ol>${pm.join('')}</ol></div>
        </div>
        <p class="note"><b>Whatever you tapped:</b> patch test first, especially on sensitive skin. Two or three drops onto your palms, pressed onto face and neck. Stop if irritation occurs.${note ? ' ' + note : ''}</p>`;
    };
    fit.addEventListener('change', e => {
      const none = fit.querySelector('input[value=none]');
      if (e.target.value === 'none' && e.target.checked) fit.querySelectorAll('input').forEach(i => { if (i.value !== 'none') i.checked = false; });
      else if (e.target.value !== 'none' && e.target.checked) none.checked = false;
      if (![...fit.querySelectorAll('input:checked')].length) none.checked = true;
      render();
    });
    render();
  }

  /* THE BAG (12-19, his ask: add to bag and the bag itself, clean and working; card layout after EON's).
     One bag for both pages, kept in this browser. Prices are placeholders until Tonya sets them (marked on the cards).
     Checkout is not wired: the payment provider is her decision, and most card processors refuse research peptides. */
  const ITEMS = Object.fromEntries(PRODUCTS.map(p => [p.key, { name: p.name, sub: `${p.mg} vial`, price: p.price, img: p.img, vial: true }]));
  ITEMS.serum = { name: 'GHK-Cu Facial Serum', sub: '30 ml', price: 38, img: 'img/bottle-thumb.webp', vial: false };
  const BAG_KEY = 'velu-bag';
  let bagItems = {};
  try { bagItems = JSON.parse(localStorage.getItem(BAG_KEY) || '{}') || {}; } catch (e) { bagItems = {}; }
  Object.keys(bagItems).forEach(k => { if (!ITEMS[k] || !(bagItems[k] > 0)) delete bagItems[k]; });
  const money = n => '$' + n.toFixed(2).replace(/\.00$/, '');
  document.body.insertAdjacentHTML('beforeend', `
  <div class="bag-scrim" hidden></div>
  <aside class="bag" id="bag" role="dialog" aria-modal="true" aria-labelledby="bagTitle" aria-hidden="true" inert>
    <header class="bag-head"><h2 id="bagTitle">Your bag <span class="bag-count"></span></h2>
      <button class="bag-x" type="button" aria-label="Close the bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <ul class="bag-items"></ul>
    <div class="bag-empty"><p>Your bag is empty.</p><a class="btn" href="index.html#range">Browse the range</a><a class="link" href="serum.html">See the serum</a></div>
    <footer class="bag-foot">
      <div class="bag-sub"><span>Subtotal</span><b></b></div>
      <p class="bag-note">Shipping and tax are worked out at checkout.</p>
      <label class="bag-ruo"><input type="checkbox"><span>The vials in my bag are for laboratory research use only, not for human or animal use.</span></label>
      <button class="btn bag-go" type="button">Checkout</button>
      <p class="bag-msg" aria-live="polite"></p>
    </footer>
  </aside>`);
  const bagEl = document.getElementById('bag'), scrim = document.querySelector('.bag-scrim');
  const list = bagEl.querySelector('.bag-items'), ruo = bagEl.querySelector('.bag-ruo'), ruoBox = ruo.querySelector('input'), msg = bagEl.querySelector('.bag-msg');
  let lastFocus = null;
  const save = () => { try { localStorage.setItem(BAG_KEY, JSON.stringify(bagItems)); } catch (e) {} };
  let lastCount = -1;
  const renderBag = () => {
    const keys = Object.keys(bagItems), count = keys.reduce((n, k) => n + bagItems[k], 0);
    /* pulse to confirm (12-21): the count pops when it goes up, never on first paint */
    if (lastCount >= 0 && count > lastCount) document.querySelectorAll('.bag-n').forEach(b => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    lastCount = count;
    const total = keys.reduce((n, k) => n + bagItems[k] * ITEMS[k].price, 0);
    document.querySelectorAll('.bag-n').forEach(b => {
      const btn = b.closest('.bag-btn'); b.textContent = count; btn.classList.toggle('has', count > 0);
      btn.setAttribute('aria-label', `Open your bag, ${count} item${count === 1 ? '' : 's'}`);
    });
    bagEl.querySelector('.bag-count').textContent = count ? `(${count})` : '';
    bagEl.classList.toggle('empty', !count);
    list.innerHTML = keys.map(k => { const it = ITEMS[k]; return `<li data-key="${k}">
      <span class="bi-pic${it.vial ? '' : ' tall'}"><img src="${it.img}" alt="" width="72" height="72"></span>
      <div class="bi-txt"><b>${it.name}</b><span>${it.sub}${it.vial ? ' · research use only' : ''}</span>
        <div class="qty"><button type="button" data-q="-1" aria-label="One fewer ${it.name}">−</button><output>${bagItems[k]}</output><button type="button" data-q="1" aria-label="One more ${it.name}">+</button></div></div>
      <div class="bi-end"><b>${money(it.price * bagItems[k])}</b><button type="button" class="bi-rm" data-rm>Remove</button></div></li>`; }).join('');
    bagEl.querySelector('.bag-sub b').textContent = money(total);
    const vials = keys.some(k => ITEMS[k].vial);
    ruo.hidden = !vials; if (!vials) ruoBox.checked = false;
    msg.textContent = '';
  };
  const openBag = () => {
    if (bagEl.classList.contains('open')) return;
    lastFocus = document.activeElement; scrim.hidden = false; bagEl.removeAttribute('inert'); bagEl.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => { bagEl.classList.add('open'); scrim.classList.add('open'); });
    document.documentElement.classList.add('bag-lock'); bagEl.querySelector('.bag-x').focus({ preventScroll: true });
  };
  const closeBag = () => {
    bagEl.classList.remove('open'); scrim.classList.remove('open'); bagEl.setAttribute('aria-hidden', 'true'); bagEl.setAttribute('inert', '');
    document.documentElement.classList.remove('bag-lock'); setTimeout(() => { scrim.hidden = true; }, 300);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add && ITEMS[add.dataset.add]) {
      e.preventDefault(); bagItems[add.dataset.add] = (bagItems[add.dataset.add] || 0) + 1; save(); renderBag();
      if (!add.dataset.t) add.dataset.t = add.innerHTML;   /* innerHTML: the phone button carries the price in a span */
      const morph = () => { add.classList.remove('morph'); void add.offsetWidth; add.classList.add('morph'); };
      add.classList.add('added'); add.textContent = 'Added'; morph();
      clearTimeout(add._t); add._t = setTimeout(() => { add.classList.remove('added'); add.innerHTML = add.dataset.t; fillShows(); morph(); }, 1200);
      const row = list.querySelector(`li[data-key="${add.dataset.add}"]`);
      if (row) { row.classList.remove('just'); void row.offsetWidth; row.classList.add('just'); row.addEventListener('animationend', () => row.classList.remove('just'), { once: true }); }
      openBag(); return;
    }
    if (e.target.closest('[data-bag-open]')) { e.preventDefault(); openBag(); }
  });
  scrim.addEventListener('click', closeBag);
  bagEl.querySelector('.bag-x').addEventListener('click', closeBag);
  bagEl.querySelector('.bag-empty').addEventListener('click', e => { if (e.target.closest('a')) closeBag(); });
  document.addEventListener('keydown', e => {
    if (!bagEl.classList.contains('open')) return;
    if (e.key === 'Escape') closeBag();
    if (e.key === 'Tab') {
      const f = [...bagEl.querySelectorAll('button,a[href],input')].filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  list.addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return; const k = li.dataset.key;
    const q = e.target.closest('[data-q]');
    if (q) bagItems[k] = Math.max(0, bagItems[k] + +q.dataset.q);
    if (e.target.closest('[data-rm]')) bagItems[k] = 0;
    if (!bagItems[k]) delete bagItems[k];
    save(); renderBag();
  });
  ruoBox.addEventListener('change', () => { msg.textContent = ''; });
  bagEl.querySelector('.bag-go').addEventListener('click', () => {
    if (!ruo.hidden && !ruoBox.checked) { msg.textContent = 'Tick the research-use box to continue.'; ruo.classList.remove('nudge'); void ruo.offsetWidth; ruo.classList.add('nudge'); return; }
    msg.textContent = 'Checkout opens when the store launches.';
  });
  addEventListener('storage', e => { if (e.key === BAG_KEY) { try { bagItems = JSON.parse(e.newValue || '{}') || {}; } catch (x) {} renderBag(); } });
  renderBag();

  /* keep her video quiet */
  document.querySelectorAll('video').forEach(v => { v.muted = true; v.volume = 0; });

  /* the bottle turns with the scroll: frames cut from her clip, drawn on a canvas, eased like the home film (lerp 0.14).
     Reduced motion or no canvas: the page keeps the still and all four notes. */
  const turn = document.getElementById('turn');
  if (turn && !reduce && turn.querySelector('canvas').getContext) {
    turn.classList.add('go');
    const steps = turn.querySelectorAll('.turn-steps li'), media = turn.querySelector('.turn-media');
    const cv = media.querySelector('canvas'), ctx = cv.getContext('2d');
    /* 193 frames at 1280 px on a computer; every second frame at 800 px on a phone */
    const phone = matchMedia('(max-width: 860px)').matches, dir = phone ? 'video/turn/m/' : 'video/turn/', ids = [];
    for (let i = 1; i <= 193; i += phone ? 2 : 1) ids.push(i);
    const imgs = ids.map(() => null);
    /* coarse to fine: every 8th frame first so the turn works at once, then the frames between */
    const order = [];
    [8, 4, 2, 1].forEach(st => { for (let i = 0; i < ids.length; i += st) if (!order.includes(i)) order.push(i); });
    if (!order.includes(ids.length - 1)) order.splice(1, 0, ids.length - 1);
    let target = 0, cur = 0, shown = -1;
    const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(media.clientWidth * d); cv.height = Math.round(media.clientHeight * d); shown = -1; };
    const paint = (im, a) => {
      const s = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.globalAlpha = a; ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h); ctx.globalAlpha = 1;
    };
    const draw = p => {
      /* blend the two frames either side of the scroll position, so a slow scroll glides instead of stepping */
      const x = p * (ids.length - 1), k0 = Math.floor(x), f = x - k0, a = imgs[k0], b = imgs[Math.min(ids.length - 1, k0 + 1)];
      if (a && b) { paint(a, 1); if (f > 0.01) paint(b, f); }
      else {
        const k = Math.round(x); let im = imgs[k];
        for (let off = 1; !im && off < ids.length; off++) im = imgs[k - off] || imgs[k + off];
        if (!im) return;
        paint(im, 1);
      }
      const n = Math.min(steps.length - 1, Math.floor(p * steps.length));
      steps.forEach((st, i) => st.classList.toggle('on', i === n));
    };
    const load = n => {
      if (n >= order.length) return;
      const i = order[n], im = new Image();
      im.onload = () => { imgs[i] = im; if (n === 0) { fit(); draw(cur); } else shown = -1; load(n + 1); };
      im.onerror = () => load(n + 1);
      im.src = dir + 'f' + String(ids[i]).padStart(3, '0') + '.webp';
    };
    /* on a phone the title scrolls past first, so the turn starts once the bottle has pinned */
    const head = turn.querySelector('.head'), narrow = matchMedia('(max-width: 900px)');
    const measure = () => { const r = turn.getBoundingClientRect(), pre = narrow.matches ? head.offsetHeight : 0, span = turn.offsetHeight - innerHeight - pre; target = Math.max(0, Math.min(1, (-r.top - pre) / span)); };
    const loop = () => { cur += (target - cur) * 0.14; if (Math.abs(cur - shown) > 0.0005) { shown = cur; draw(cur); } requestAnimationFrame(loop); };
    addEventListener('scroll', measure, { passive: true }); addEventListener('resize', () => { fit(); measure(); });
    load(0); measure(); requestAnimationFrame(loop);
  }

  /* TONYA'S BOXES (12-21, his ask): on the draft every dashed box can be typed in. What she types shows in every box
     with the same key (her company name fills every footer at once), prices flow into the bag, and it is kept twice:
     in this browser at once, and on Christian's PC (preview/fill_server.py, through the Tailscale Funnel) when that
     answers. For launch tools/bake_fill.py writes the values in as plain text, so no box is left to type in. */
  function fillShows() {
    document.querySelectorAll('[data-fill-show]').forEach(el => {
      const src = document.querySelector(`[data-fill="${el.dataset.fillShow}"]`);
      if (src) el.textContent = src.textContent;
    });
  }
  const fills = [...document.querySelectorAll('[data-fill]')];
  if (fills.length) {
    const FILL_URL = window.VELU_FILL_URL || 'https://desktop-no8507a.tail81a54d.ts.net:10000/velu-fill';
    const LKEY = 'velu-fill', page = location.pathname.split('/').pop() || 'index.html';
    let local = {};
    try { local = JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch (e) { local = {}; }
    const keep = () => { try { localStorage.setItem(LKEY, JSON.stringify(local)); } catch (e) {} };
    Object.values(ITEMS).forEach(it => { it.base = it.price; });
    const isPrice = k => /^price_/.test(k);
    const tidy = (k, v) => { v = v.replace(/\s+/g, ' ').trim(); return isPrice(k) && /^\d+(\.\d{1,2})?$/.test(v) ? '$' + v : v; };
    const show = (k, v, except) => {
      document.querySelectorAll(`[data-fill="${k}"]`).forEach(el => {
        el.classList.toggle('filled', !!v);
        if (el !== except) el.textContent = v || el.dataset.def;
      });
      fillShows();
      const it = isPrice(k) && ITEMS[k.slice(6)];
      if (it) { const n = parseFloat((v || '').replace(/[^0-9.]/g, '')); it.price = n > 0 ? n : it.base; renderBag(); }
    };
    const note = document.createElement('p');
    note.className = 'fill-note'; note.setAttribute('role', 'status'); document.body.appendChild(note);
    let noteT;
    const say = (t, ok) => { note.textContent = t; note.classList.toggle('warn', !ok); note.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => note.classList.remove('on'), 2600); };
    const send = k => fetch(FILL_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ key: k, value: local[k].v, page }) })
      .then(r => { if (!r.ok) throw new Error(r.status); local[k].sent = 1; keep(); return true; }).catch(() => false);
    const timers = {};
    const commit = (k, v) => {
      local[k] = { v, sent: 0 }; keep(); clearTimeout(timers[k]);
      timers[k] = setTimeout(() => send(k).then(ok => say(ok ? 'Saved' : 'Saved on this device. It sends next time.', ok)), 700);
    };
    const plain = (() => { const d = document.createElement('div'); d.contentEditable = 'plaintext-only'; return d.contentEditable === 'plaintext-only'; })();
    fills.forEach(el => {
      el.dataset.def = el.textContent;
      el.contentEditable = plain ? 'plaintext-only' : 'true'; el.spellcheck = false; el.tabIndex = 0;
      el.setAttribute('role', 'textbox'); el.setAttribute('aria-label', el.title);
      /* an unfilled box empties when she taps it (its example stays faint behind the caret); a filled one edits in place */
      el.addEventListener('focus', () => { if (!el.classList.contains('filled')) el.textContent = ''; });
      el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
      el.addEventListener('paste', e => { if (plain) return; e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text')); });
      el.addEventListener('input', () => { const k = el.dataset.fill, v = el.textContent.replace(/\s+/g, ' ').trim(); show(k, v, el); commit(k, v); });
      el.addEventListener('blur', () => {
        const k = el.dataset.fill, v = tidy(k, el.textContent);
        el.textContent = v || el.dataset.def; show(k, v, el);
        if (!local[k] || local[k].v !== v) commit(k, v);
      });
    });
    Object.keys(local).forEach(k => show(k, local[k].v));
    fetch(FILL_URL, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(d => {
      if (!d || !d.values) return;
      Object.entries(d.values).forEach(([k, s]) => { if (local[k] && !local[k].sent) return; local[k] = { v: s.v, sent: 1 }; show(k, s.v); });
      keep();
      const unsent = Object.keys(local).filter(k => !local[k].sent);
      if (unsent.length) Promise.all(unsent.map(send)).then(r => { if (r.every(Boolean)) say('Saved', true); });
    }).catch(() => {});
  }
})();
/* PHONE MENU (12-25, Christian: "menus are always needed, for easy mobile use"). Opens under the bar, holds the page
   still, closes on a link, Esc, the bag, or widening past 900 px. Focus moves in only when opened from the keyboard. */
(function () {
  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('mnav'), bar = document.getElementById('nav');
  if (!btn || !menu || !bar) return;
  const root = document.documentElement;
  const isOpen = () => root.classList.contains('menu-open');
  const set = (open, refocus, keyboard) => {
    if (open) menu.style.setProperty('--mtop', Math.max(0, Math.round(bar.getBoundingClientRect().bottom)) + 'px');
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.inert = !open;
    if (open && keyboard) { const a = menu.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
    if (!open && refocus) btn.focus({ preventScroll: true });
  };
  menu.inert = true;
  btn.addEventListener('click', e => set(!isOpen(), false, e.detail === 0));
  menu.addEventListener('click', e => { if (e.target.closest('a') || e.target === menu) set(false); });
  document.addEventListener('click', e => { if (isOpen() && e.target.closest('[data-bag-open],[data-add]')) set(false); }, true);
  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { set(false, true); return; }
    if (e.key !== 'Tab') return;
    const f = [btn, ...menu.querySelectorAll('a')], i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches && isOpen()) set(false); });
})();

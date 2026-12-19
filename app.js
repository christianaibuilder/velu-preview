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
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('revealed'); io.unobserve(x.target); } }),
      { rootMargin: '0px 0px -22% 0px', threshold: 0.01 });
    els.forEach(e => io.observe(e));
  }

  /* sticky phone action after the first screen */
  const cta = document.getElementById('stickyCta');
  if (cta) {
    const hero = document.querySelector('.hero, .shero');
    const tick = () => cta.classList.toggle('show', hero && scrollY > hero.offsetTop + hero.offsetHeight - 80);
    addEventListener('scroll', tick, { passive: true }); tick();
  }

  /* the range: one card per compound; a photo where one exists (AI-made from her label until her own), else the vial drawn as its label */
  const PRODUCTS = [
    { key: 'reta', name: 'RETA', full: 'Retatrutide', mg: '15 mg', form: 'lyophilised vial', lot: 'VL-2612-01' },
    { key: 'glow', name: 'GLOW', full: 'TB-500 · BPC-157 · GHK-Cu', mg: '70 mg', form: 'lyophilised vial', lot: 'VL-2612-02', img: 'img/vial-glow.webp' },
    { key: 'nad', name: 'NAD+', full: 'Nicotinamide adenine dinucleotide', mg: '500 mg', form: 'lyophilised vial', lot: 'VL-2612-04', img: 'img/vial-nad.webp' },
    { key: 'cjc', name: 'CJC+IPA', full: 'CJC-1295 (no DAC) + ipamorelin', mg: '10 mg', form: 'lyophilised vial', lot: 'VL-2612-03', img: 'img/vial-cjc.webp' }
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
      <div class="vial${p.img ? ' photo' : ''}">${p.img ? `<img src="${p.img}" alt="VÉLU ${p.name} vial, ${p.mg}" width="800" height="800" loading="lazy">` : vial(p)}</div>
      <h3>${p.name}</h3>
      <p class="spec">${p.full}<br>${p.mg} per vial · ${p.form}</p>
      <div class="ruo"><span>Research use only</span><a class="btn ghost" href="#lot" data-lot="${p.lot}">Lot ${p.lot.slice(-2)}</a></div>
    </article>`).join('');
    cards.addEventListener('click', e => { const a = e.target.closest('[data-lot]'); if (a) { const i = document.getElementById('lotIn'); if (i) i.value = a.dataset.lot; } });
  }

  /* the pinned scene: progress 0..1 across the tall section, eased in a frame loop, redrawn only when it changes */
  const film = document.getElementById('film');
  if (film) {
    const outline = document.getElementById('vOutline');
    const len = outline.getTotalLength(); outline.style.strokeDasharray = len; outline.style.strokeDashoffset = len;
    const glass = document.getElementById('vGlass'), cake = document.getElementById('vCake'), cap = document.getElementById('vCap'), label = document.getElementById('vLabel');
    const chs = film.querySelectorAll('.ch'), bars = [0, 1, 2].map(i => document.getElementById('p' + i));
    const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
    let target = -1, shown = -2, cur = -1;
    /* t runs -1..0 while the film scrolls into view (the vial builds: outline, glass, powder, cap), then 0..1 while it is
       pinned (the label fills in line by line, in step with the three chapters). So the first pinned screen is never empty. */
    const tName = document.getElementById('tName'), tMg = document.getElementById('tMg'), tLot = document.getElementById('tLot');
    const draw = t => {
      const a = Math.max(0, Math.min(1, t + 1)), p = Math.max(0, t);
      outline.style.strokeDashoffset = len * (1 - seg(a, 0, 0.5));
      glass.style.opacity = seg(a, 0.3, 0.7);
      cake.style.opacity = seg(a, 0.5, 0.85); cake.style.transform = `translateY(${(1 - seg(a, 0.5, 0.85)) * 8}px)`;
      cap.style.opacity = seg(a, 0.65, 1); cap.style.transform = `translateY(${(1 - seg(a, 0.65, 1)) * -10}px)`;
      label.style.opacity = seg(p, 0, 0.1); label.style.transform = `scale(${0.96 + 0.04 * seg(p, 0, 0.1)})`; label.style.transformOrigin = '110px 192px';
      tName.style.opacity = seg(p, 0.04, 0.16); tMg.style.opacity = seg(p, 0.36, 0.48); tLot.style.opacity = seg(p, 0.7, 0.82);
      const ch = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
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

  /* bag: a count, nothing more, until the store exists */
  const bag = document.getElementById('bagBtn');
  if (bag) bag.addEventListener('click', () => { const n = bag.querySelector('b'); n.textContent = (+n.textContent || 0) + 1; bag.classList.add('added'); setTimeout(() => bag.classList.remove('added'), 500); });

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
})();

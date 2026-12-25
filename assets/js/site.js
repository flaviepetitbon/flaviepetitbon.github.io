(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bkUi = (mag) => {
      const P = JSON.parse(mag.dataset.pages), S = mag._bk, cur = S.cur, pg = P[cur];
      mag.style.setProperty('--pc', pg.c); mag.style.setProperty('--pd', pg.d);
      mag.querySelectorAll('.bk-dot').forEach((d, k) => d.classList.toggle('on', k === cur));
      mag.querySelector('.bk-n b').textContent = cur + 1;
      mag.querySelector('.bk-prev').disabled = cur === 0; mag.querySelector('.bk-next').disabled = cur === P.length - 1;
      mag.querySelectorAll('.bk-g').forEach((g) => { g.hidden = +g.dataset.p !== cur + 1; });
      mag.querySelectorAll('.bk-fam').forEach((f) => { f.hidden = f.dataset.f !== pg.f; });
      mag.querySelectorAll('.bk-chip').forEach((c) => c.classList.toggle('on', +c.dataset.pg === cur + 1));
      mag.querySelector('.book').setAttribute('aria-label', 'Catalogue des offres, page ' + (cur + 1) + ' sur ' + P.length + ' : ' + pg.a);
      [cur - 1, cur + 1].forEach((k) => { if (P[k]) bkLoad(P[k].s); });
    };
    const bkLoad = (src) => { const C = window.__bkc || (window.__bkc = {}); return C[src] || (C[src] = new Promise((r) => { const im = new Image(); im.onload = im.onerror = () => r(); im.src = src; })); };
    const bkGo = async (mag, n) => {
      const P = JSON.parse(mag.dataset.pages), S = mag._bk || (mag._bk = { cur: 0, busy: false, q: null });
      if (!(n >= 0 && n < P.length) || n === S.cur) return;
      if (S.busy) { S.q = n; return; }
      S.busy = true;
      try {
      await bkLoad(P[n].s);
      const book = mag.querySelector('.book'), hl = book.querySelector('.bk-l'), hr = book.querySelector('.bk-r'), leaf = book.querySelector('.bk-leaf');
      const ff = leaf.querySelector('.bk-f'), fb = leaf.querySelector('.bk-b'), from = S.cur, fwd = n > from;
      const bg = (el, i) => { el.style.backgroundImage = 'url("' + P[i].s + '")'; };
      const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      S.cur = n;
      if (still || !leaf.animate) { bg(hl, n); bg(hr, n); bkUi(mag); return; }
      book.classList.add('flip');
      leaf.className = 'bk-leaf ' + (fwd ? 'fw' : 'bw');
      bg(ff, from); bg(fb, n); bg(fwd ? hr : hl, n);
      leaf.style.display = 'block';
      bkUi(mag);
      const dur = 900, a = leaf.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(' + (fwd ? -180 : 180) + 'deg)' }], { duration: dur, easing: 'cubic-bezier(.45,.05,.3,1)' });
      ff.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur / 2, easing: 'ease-in', fill: 'forwards' });
      fb.firstChild.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' });
      await a.finished;
      bg(fwd ? hl : hr, n);
      leaf.style.display = 'none'; book.classList.remove('flip');
      } catch (err) { const bk = mag.querySelector('.book'); if (bk) bk.classList.remove('flip'); } finally { S.busy = false; }
      if (S.q !== null) { const q = S.q; S.q = null; bkGo(mag, q); }
    };
    const bkAct = (e, t) => {
      const mag = t.closest('.mag'); if (!mag) return;
      if (e.target.closest && e.target.closest('a')) return;
      if (e.stopPropagation) e.stopPropagation();
      const S = mag._bk || (mag._bk = { cur: 0, busy: false, q: null });
      if (t.dataset.zoom) { const lb = mag.querySelector('.bk-lb'), im = lb.querySelector('img'), P = JSON.parse(mag.dataset.pages); im.src = P[S.cur].s; im.alt = P[S.cur].a; if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); return; }
      if (t.dataset.close) { const dl = t.closest('dialog'); if (dl.close) dl.close(); else dl.removeAttribute('open'); return; }
      if (t.dataset.pg) { bkGo(mag, +t.dataset.pg - 1); return; }
      if (t.dataset.dir) { bkGo(mag, S.cur + +t.dataset.dir); return; }
      if (e.target === t) { const r = t.getBoundingClientRect(); bkGo(mag, S.cur + (e.clientX - r.left > r.width / 2 ? 1 : -1)); }
    };
  const setBubble = (w, open) => {
    w.dataset.open = open ? 'true' : 'false';
    w.querySelectorAll('[aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
    const l = w.querySelector('.bub-label'); if (l) l.textContent = open ? 'Fermer' : 'Contact';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'bk') { bkAct(e, b); return; }
    if (a === 'prev' || a === 'next') {
      const cw = b.closest('[data-carousel]'), t = cw && cw.querySelector('[data-track]');
      if (t) { const c = t.firstElementChild, g = parseFloat(getComputedStyle(t).columnGap) || 20; const st = c ? c.getBoundingClientRect().width + g : Math.min(t.clientWidth * 0.8, 380); const bh = reduce ? 'auto' : 'smooth', loop = true; if (loop && a === 'next' && t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) t.scrollTo({ left: 0, behavior: bh }); else if (loop && a === 'prev' && t.scrollLeft <= 8) t.scrollTo({ left: t.scrollWidth, behavior: bh }); else t.scrollBy({ left: (a === 'next' ? 1 : -1) * st, behavior: bh }); }
    } else if (a === 'pop') {
      const wasA = b.classList.contains('popA');
      b.classList.remove('popA', 'popB'); void b.offsetWidth; b.classList.add(wasA ? 'popB' : 'popA');
    } else if (a === 'ms') {
      const m = b.closest('.ms'); const o = m.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false');
    } else if (a === 'like') {
      const w = b.closest('[data-likes]'); const on = !b.classList.contains('on');
      w.querySelectorAll('.lk.on, .lk-d.on').forEach((x) => x.classList.remove('on'));
      const wasA = b.classList.contains('popA');
      b.classList.remove('popA', 'popB'); void b.offsetWidth; b.classList.add(wasA ? 'popB' : 'popA');
      if (on) { b.classList.add('on'); const ld = w.querySelector('.lk-d[data-i="' + b.dataset.i + '"]'); if (ld) ld.classList.add('on'); }
    } else if (a === 'frall') { const f = b.previousElementSibling; if (f) { f.classList.add('all'); f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } b.remove();
    } else if (a === 'likeoff') {
      if (!e.target.closest('.lk-d')) b.querySelectorAll('.lk.on, .lk-d.on').forEach((x) => x.classList.remove('on'));
    } else if (a === 'boom') {
      b.closest('[data-boom]').classList.add('open');
    } else if (a === 'bubble') {
      const w = b.closest('[data-bubble]'); setBubble(w, w.dataset.open !== 'true');
    }
  });
  document.querySelectorAll('.bub-panel a[href*="#"]').forEach((l) => l.addEventListener('click', () => setBubble(l.closest('[data-bubble]'), false)));
  const ft = document.querySelector('.site-footer');
  if (ft && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => document.querySelectorAll('[data-bubble]').forEach((w) => {
      w.classList.toggle('bub-off', e.isIntersecting);
      if (e.isIntersecting) setBubble(w, false);
    }))).observe(ft);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const w = document.querySelector('[data-bubble][data-open="true"]');
    if (w) { setBubble(w, false); const wb = w.querySelector('button[aria-controls]'); if (wb) wb.focus(); }
  });
  document.querySelectorAll('[data-stk-start]').forEach((s) => {
    if (!('IntersectionObserver' in window)) return;
    s.classList.add('wait');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { s.classList.remove('wait'); io.disconnect(); } }), { threshold: 0.3 });
    io.observe(s);
  });
  if ('IntersectionObserver' in window) document.querySelectorAll('[data-boom]').forEach((w) => {
    const auto = w.hasAttribute('data-boom-auto');
    new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) { if (!auto) w.classList.remove('open'); }
      else if (auto && e.intersectionRatio >= 0.35) w.classList.add('open');
    }), { threshold: auto ? [0, 0.35] : 0 }).observe(w);
  });
  // Curseur : rose clair cerclé de blanc quand il passe sur un fond rose foncé, pour rester visible.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const root = document.documentElement; let lastT = null;
    const dark = (s) => (s.match(/rgba?\([^)]+\)/g) || []).some((c) => { const v = c.match(/[\d.]+/g).map(Number); return (v.length < 4 || v[3] > 0.5) && v[0] > 150 && v[1] < 110 && v[2] > 60 && v[0] - v[1] > 90; });
    const onPink = (el) => {
      for (; el && el.nodeType === 1 && el !== root; el = el.parentElement) {
        const cs = getComputedStyle(el);
        if (cs.backgroundImage !== 'none') return dark(cs.backgroundImage);
        const v = cs.backgroundColor.match(/[\d.]+/g);
        if (v && (v.length < 4 || +v[3] > 0.5)) return dark(cs.backgroundColor);
      }
      return false;
    };
    let mx = -1, my = -1, raf = 0, again = 0;
    const upd = (force) => { raf = 0; const el = document.elementFromPoint(mx, my); if (el === lastT && !force) return; lastT = el; root.classList.toggle('cur-pk', !!el && onPink(el)); if (!force) { clearTimeout(again); again = setTimeout(() => upd(true), 350); } };
    const ask = () => { if (!raf) raf = requestAnimationFrame(() => upd(false)); };
    document.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; ask(); }, { passive: true });
    window.addEventListener('scroll', () => { if (mx >= 0) { lastT = null; ask(); } }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { root.classList.remove('cur-pk'); lastT = null; });
  }
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cols = ['#D81B70', '#D4DC2F', '#8FB3D6', '#F08CB8']; let last = 0, n = 0;
    document.addEventListener('mousemove', (e) => {
      const t = performance.now(); if (t - last < 45) return; last = t;
      const sp = document.createElement('span'); sp.className = 'cur-sp'; sp.textContent = '✦'; sp.setAttribute('aria-hidden', 'true');
      sp.style.left = e.clientX + 8 + 'px'; sp.style.top = e.clientY + 12 + 'px'; sp.style.color = cols[n++ % cols.length];
      document.body.appendChild(sp); setTimeout(() => sp.remove(), 820);
    }, { passive: true });
  }
  // Bulles du haut de page : cachées dès qu'elles touchent le titre, le texte ou les boutons.
  const hbFit = () => {
    document.querySelectorAll('.deco.hb, .hero-glow .deco').forEach((d) => {
      d.classList.remove('hb-off');
      if (getComputedStyle(d).display === 'none') return;
      const sec = d.closest('section'); const m = (d.querySelector('.msg') || d).getBoundingClientRect();
      const mx = d.classList.contains('hb') ? 18 : 14, my = d.classList.contains('hb') ? 24 : 10;
      const r = { l: m.left - mx, r: m.right + mx, t: m.top - my, b: m.bottom + my };
      const hit = (q) => q.width && q.height && q.left < r.r && q.right > r.l && q.top < r.b && q.bottom > r.t;
      const w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT); let n, off = false;
      while (!off && (n = w.nextNode())) {
        if (!n.textContent.trim() || n.parentElement.closest('.deco')) continue;
        const g = document.createRange(); g.selectNodeContents(n);
        for (const q of g.getClientRects()) if (hit(q)) { off = true; break; }
      }
      if (!off) sec.querySelectorAll('a.btn, .btn').forEach((b) => { if (!b.closest('.deco') && hit(b.getBoundingClientRect())) off = true; });
      d.classList.toggle('hb-off', off);
    });
  };
  hbFit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(hbFit);
  window.addEventListener('load', () => { hbFit(); setTimeout(hbFit, 1400); });
  let hbT; window.addEventListener('resize', () => { clearTimeout(hbT); hbT = setTimeout(hbFit, 120); });
  // Réalisations mises en page comme le portfolio : la page Canva (1366 de large) est mise à l'échelle de l'écran.
  const cvs = document.querySelectorAll('[data-cv]');
  if (cvs.length) { const cvK = () => cvs.forEach((c) => { if (c.clientWidth) c.style.setProperty('--k', (c.clientWidth / 1366).toFixed(4)); }); cvK(); window.addEventListener('resize', cvK); window.addEventListener('load', cvK); }
  // Fiches Réalisations : la photo de gauche suit le scroll, centrée à l'écran, et s'arrête au milieu du bloc Outils.
  const pfZ = () => document.querySelectorAll('.pf-zoom').forEach((z) => {
    const l = z.querySelector('.pf-zl'), c = l && l.firstElementChild; if (!c) return;
    l.style.paddingBottom = '';
    if (getComputedStyle(z).gridTemplateColumns.split(' ').length < 2) return;
    const h = c.offsetHeight; l.style.setProperty('--zh', h + 'px');
    l.style.paddingBottom = Math.max(0, (l.offsetHeight - h) / 2) + 'px';
  });
  if (document.querySelector('.pf-zoom')) {
    pfZ(); window.addEventListener('load', pfZ);
    let pzT; window.addEventListener('resize', () => { clearTimeout(pzT); pzT = setTimeout(pfZ, 120); });
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => { clearTimeout(pzT); pzT = setTimeout(pfZ, 60); }); document.querySelectorAll('.pf-zr, .pf-zl > *').forEach((e) => ro.observe(e)); }
  }
  document.querySelectorAll('video[autoplay]:not([data-lazyplay])').forEach((v) => { v.muted = true; const p = v.play(); if (p) p.catch(() => {}); });
  const lzv = document.querySelectorAll('video[data-lazyplay]');
  // Lecture auto bloquée (mode économie d'énergie, économiseur de données) : on affiche les contrôles pour lancer à la main.
  const vplay = (v) => { if (!v.controls) v.muted = true; if (v.preload === 'none') v.preload = 'auto'; if (v.dataset.rate) v.defaultPlaybackRate = v.playbackRate = +v.dataset.rate; const p = v.play(); if (p) p.catch((er) => { if (er && er.name === 'NotAllowedError') { if (v.dataset.retry) { v.controls = true; return; } v.dataset.retry = '1'; const ro = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; ro.disconnect(); setTimeout(() => { const q = v.play(); if (q) q.catch(() => { v.controls = true; }); }, 400); }, { threshold: 0.4 }); ro.observe(v); return; } v.addEventListener('canplay', () => { const q = v.play(); if (q) q.catch(() => { v.controls = true; }); }, { once: true }); }); };
  // Un clic sur une vidéo en lecture auto affiche ses contrôles (son, pause, plein écran).
  lzv.forEach((v) => v.addEventListener('click', () => { if (!v.controls) { v.controls = true; if (v.paused) vplay(v); } }));
  if (lzv.length && !reduce) {
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) vplay(e.target); else e.target.pause(); }), { rootMargin: '200px 0px' });
      lzv.forEach((v) => vio.observe(v));
    } else lzv.forEach(vplay);
  } else if (lzv.length) lzv.forEach((v) => { v.autoplay = false; v.pause(); v.controls = true; });
  document.querySelectorAll('[data-carousel]').forEach((c) => {
    const n = c.querySelector('[data-count]'), t = c.querySelector('[data-track]'); if (!n || !t) return;
    const up = () => { const w = t.firstElementChild ? t.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(t).columnGap) || 0) : 1; const i = Math.round(t.scrollLeft / w); n.textContent = (i + 1) + ' / ' + t.children.length; c.querySelectorAll('[data-dot]').forEach((d, k) => d.classList.toggle('on', k === i)); };
    t.addEventListener('scroll', () => { clearTimeout(t._cu); t._cu = setTimeout(up, 80); }, { passive: true });
  });
  document.querySelectorAll('[data-carousel][data-auto]').forEach((c) => {
    const t = c.querySelector('[data-track]'); if (!t || reduce) return;
    let paused = false, stopped = false;
    c.addEventListener('mouseenter', () => { paused = true; }); c.addEventListener('mouseleave', () => { paused = false; });
    c.addEventListener('focusin', () => { paused = true; }); c.addEventListener('focusout', () => { paused = false; });
    c.addEventListener('click', (e) => { if (e.target.closest('[data-act]')) stopped = true; });
    t.addEventListener('touchstart', () => { stopped = true; }, { passive: true });
    setInterval(() => {
      if (paused || stopped || document.hidden) return;
      const card = t.firstElementChild; const step = card ? card.getBoundingClientRect().width + (parseFloat(getComputedStyle(t).columnGap) || 20) : 300;
      if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) t.scrollTo({ left: 0, behavior: 'smooth' });
      else t.scrollBy({ left: step, behavior: 'smooth' });
    }, 3200);
  });
  document.querySelectorAll('[data-frise]').forEach((f) => {
    const items = [...f.querySelectorAll('ol > li')];
    if (items.length < 2) return;
    f.classList.add('js');
    let raf = 0;
    const tick = () => {
      raf = 0;
      const mid = window.innerHeight * 0.62;
      items.forEach((li) => { const a = li.querySelector('.fr-ar'); if (a) li.classList.toggle('lit', a.getBoundingClientRect().top < mid); });
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('resize', req);
    window.addEventListener('scroll', req, { passive: true });
  });
  const sels = document.querySelectorAll('.sel');
  if (sels.length) {
    if (reduce || !('IntersectionObserver' in window)) sels.forEach((x) => x.classList.add('on'));
    else { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)), { threshold: 0.9 }); sels.forEach((x) => io.observe(x)); }
  }
  const top = document.querySelector('[data-totop]');
  if (top) {
    const tt = () => top.classList.toggle('show', window.scrollY > 500);
    tt(); window.addEventListener('scroll', tt, { passive: true });
    top.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }
  const hd = document.querySelector('.site-header');
  if (hd) {
    const onScroll = () => hd.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const bg = hd.querySelector('.hd-burger');
    if (bg) {
      const setOpen = (o) => { hd.classList.toggle('open', o); bg.setAttribute('aria-expanded', o); bg.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); };
      bg.addEventListener('click', () => setOpen(!hd.classList.contains('open')));
      hd.querySelectorAll('.hd-nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
      document.addEventListener('click', (e) => { if (!hd.contains(e.target)) setOpen(false); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hd.classList.contains('open')) { setOpen(false); bg.focus(); } });
    }
  }
  const bro = new URLSearchParams(location.search).get('brochure'), bf = document.querySelector('form[data-form]');
  if (bro && bf) {
    const cats = { strategie: ['Audit & stratégie', 'Stratégie'], reseaux: ['Réseaux sociaux', 'Réseaux sociaux'], 'photo-video': ['Photo & vidéo', 'Photo & vidéo'], evenementiel: ['Événementiel', 'Événementiel'], supports: ['Supports', 'Supports'], coaching: ['Coaching', 'Coaching'], web: ['Site web', 'Site web'], mailing: ['Emailing', 'Emailing'], presse: ['Presse', 'Presse'], influence: ['Influence', 'Influence'] };
    const c = cats[bro];
    if (c) bf.querySelectorAll('input[name=type]').forEach((x) => { if (x.value === c[0]) x.checked = true; });
    const ta = bf.querySelector('[name=message]'), sub = bf.querySelector('[name=subject]');
    if (ta && !ta.value) ta.value = 'Bonjour Flavie,\n\nPeux-tu m’envoyer ta brochure tarifaire' + (c ? ' (' + c[1] + ')' : '') + ' ?\n\nMon projet en quelques mots : ';
    if (sub) sub.value = 'Demande de brochure tarifaire' + (c ? ' · ' + c[1] : '');
  }
  document.querySelectorAll('form[data-form]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = f.querySelector('[data-msg]'), b = f.querySelector('[type=submit]');
    const say = (t, ok) => { m.textContent = t; m.dataset.ok = ok; m.hidden = false; m.focus(); };
    const d = new FormData(f);
    if (d.get('botcheck')) return;
    d.set('projet', d.getAll('type').join(', ')); d.delete('type');
    b.disabled = true;
    try {
      const ac = window.AbortController ? new AbortController() : null, to = ac ? setTimeout(() => ac.abort(), 15000) : 0;
      const r = await fetch(f.action, { method: 'POST', headers: { Accept: 'application/json' }, body: d, signal: ac ? ac.signal : undefined });
      clearTimeout(to);
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      f.reset(); say('Merci ! Ton message est bien parti, je te réponds très vite ✦', true);
    } catch (err) { say('Oups, l’envoi n’a pas marché. Réessaie dans quelques minutes.', false); }
    b.disabled = false;
  }));

  document.querySelectorAll('.mag').forEach((mag) => {
    mag._bk = { cur: 0, busy: false, q: null };
    const book = mag.querySelector('.book');
    book.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); bkGo(mag, mag._bk.cur + (e.key === 'ArrowRight' ? 1 : -1)); } });
    let sx = null, sy = 0;
    book.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    book.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) bkGo(mag, mag._bk.cur + (dx < 0 ? 1 : -1)); });
    const lb = mag.querySelector('.bk-lb'); if (lb) lb.addEventListener('click', (e) => { if (e.target === lb) { if (lb.close) lb.close(); else lb.removeAttribute('open'); } });
    const ids = JSON.parse(mag.dataset.ids || '{}'), h = location.hash.slice(1);
    if (Object.prototype.hasOwnProperty.call(ids, h)) { mag.scrollIntoView({ block: 'start' }); setTimeout(() => bkGo(mag, ids[h] - 1), 350); }
    else window.addEventListener('load', () => bkUi(mag));
  });
})();

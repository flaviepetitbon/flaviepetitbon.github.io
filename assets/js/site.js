(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setBubble = (w, open) => {
    w.dataset.open = open ? 'true' : 'false';
    w.querySelectorAll('[aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
    const l = w.querySelector('.bub-label'); if (l) l.textContent = open ? 'Fermer' : 'Contact';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'prev' || a === 'next') {
      const t = b.closest('[data-carousel]')?.querySelector('[data-track]');
      if (t) { const c = t.firstElementChild, g = parseFloat(getComputedStyle(t).columnGap) || 20; const st = c ? c.getBoundingClientRect().width + g : Math.min(t.clientWidth * 0.8, 380); t.scrollBy({ left: (a === 'next' ? 1 : -1) * st, behavior: reduce ? 'auto' : 'smooth' }); }
    } else if (a === 'pop') {
      const wasA = b.classList.contains('popA');
      b.classList.remove('popA', 'popB'); void b.offsetWidth; b.classList.add(wasA ? 'popB' : 'popA');
    } else if (a === 'ms') {
      const m = b.closest('.ms'); const o = m.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false');
    } else if (a === 'boom') {
      b.closest('[data-boom]').classList.add('open');
    } else if (a === 'bubble') {
      const w = b.closest('[data-bubble]'); setBubble(w, w.dataset.open !== 'true');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const w = document.querySelector('[data-bubble][data-open="true"]');
    if (w) { setBubble(w, false); w.querySelector('button[aria-controls]')?.focus(); }
  });
  if ('IntersectionObserver' in window) document.querySelectorAll('[data-boom]').forEach((w) => {
    new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) w.classList.remove('open'); })).observe(w);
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
  document.querySelectorAll('form[data-form]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = f.querySelector('[data-msg]'), b = f.querySelector('[type=submit]');
    const say = (t, ok) => { m.textContent = t; m.dataset.ok = ok; m.hidden = false; m.focus(); };
    const d = new FormData(f), key = d.get('access_key');
    if (d.get('botcheck')) return;
    if (!key) {
      const body = 'De : ' + d.get('nom') + ' (' + d.get('email') + ')\n' + (d.get('activite') ? 'Activité : ' + d.get('activite') + '\n' : '') + (d.getAll('type').length ? 'Projet : ' + d.getAll('type').join(', ') + '\n' : '') + '\n' + d.get('message');
      window.location.href = 'mailto:flaviepetitbonpro@gmail.com?subject=' + encodeURIComponent('Message depuis le site') + '&body=' + encodeURIComponent(body);
      say('Ta messagerie s’ouvre avec ton message : il ne reste plus qu’à l’envoyer ✦', true);
      return;
    }
    d.set('projet', d.getAll('type').join(', ')); d.delete('type');
    b.disabled = true;
    try {
      const r = await fetch(f.action, { method: 'POST', headers: { Accept: 'application/json' }, body: d });
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      f.reset(); say('Merci ! Ton message est bien parti, je te réponds très vite ✦', true);
    } catch (err) { say('Oups, l’envoi n’a pas marché. Écris-moi directement à flaviepetitbonpro@gmail.com', false); }
    b.disabled = false;
  }));
})();

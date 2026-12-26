(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // nav turns solid after scrolling
  const nav = $('.nav');
  const onScroll = () => nav && nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 }) : null;
  $$('.rv').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  setTimeout(() => $$('.rv:not(.in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }), 1200);

  // count-up numbers
  const countIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const t0 = performance.now(), dur = 1100;
    const step = t => { const p = Math.max(0, Math.min(1, (t - t0) / dur)), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = pre + v + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); countIO.unobserve(el);
  }), { threshold: .6 }) : null;
  $$('[data-count]').forEach(el => countIO && countIO.observe(el));

  // work filters
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    $$('[data-group]').forEach(g => g.classList.toggle('hide', f !== 'all' && g.dataset.group !== f));
  }));

  // copy email
  $$('.copy').forEach(b => b.addEventListener('click', async e => {
    e.preventDefault();
    try { await navigator.clipboard.writeText(b.dataset.email); b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1600); }
    catch { location.href = 'mailto:' + b.dataset.email; }
  }));

  // case study tabs
  const tabs = $$('.cs-tabs button');
  if (tabs.length) {
    const panels = $$('.panel');
    const go = (i, scroll) => {
      tabs.forEach((t, j) => t.setAttribute('aria-selected', j === i));
      panels.forEach((p, j) => p.hidden = j !== i);
      history.replaceState(null, '', '#' + tabs[i].dataset.id);
      if (scroll) $('.cs-tabs').scrollIntoView({ behavior: 'smooth' });
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => go(i, true)));
    $$('.panel-nav [data-step]').forEach(b => b.addEventListener('click', () => {
      const cur = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
      go(Math.max(0, Math.min(tabs.length - 1, cur + +b.dataset.step)), true);
    }));
    const start = tabs.findIndex(t => '#' + t.dataset.id === location.hash);
    go(start < 0 ? 0 : start, false);
  }

  // user stories accordion
  $$('.story button').forEach(b => b.addEventListener('click', () => {
    const s = b.closest('.story'); s.classList.toggle('open'); b.setAttribute('aria-expanded', s.classList.contains('open'));
  }));

  // lightbox
  const shots = $$('.shot');
  if (shots.length) {
    const lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Screenshot');
    lb.innerHTML = '<button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous">‹</button><img alt=""><p></p><button class="nx" aria-label="Next">›</button>';
    document.body.appendChild(lb);
    let k = 0;
    const open = i => { k = (i + shots.length) % shots.length; const im = $('img', shots[k]);
      $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = $('figcaption', shots[k])?.textContent || ''; lb.classList.add('on'); };
    shots.forEach((s, i) => { s.tabIndex = 0; s.addEventListener('click', () => open(i)); s.addEventListener('keydown', e => e.key === 'Enter' && open(i)); });
    $('.x', lb).onclick = () => lb.classList.remove('on');
    $('.pv', lb).onclick = () => open(k - 1); $('.nx', lb).onclick = () => open(k + 1);
    lb.addEventListener('click', e => e.target === lb && lb.classList.remove('on'));
    addEventListener('keydown', e => { if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowRight') open(k + 1); if (e.key === 'ArrowLeft') open(k - 1); });
  }
})();

/* interactive extras */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // spotlight that follows the cursor on the light boxes
  document.querySelectorAll('.box').forEach(b => b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
  // 3D tilt with glare on work cards
  if (fine && !reduce) document.querySelectorAll('.card').forEach(c => {
    const g = document.createElement('span'); g.className = 'glare'; c.appendChild(g);
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-6px)`;
      c.style.setProperty('--gx', x * 100 + '%'); c.style.setProperty('--gy', y * 100 + '%');
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
  // magnetic buttons
  if (fine && !reduce) document.querySelectorAll('.btn, .hero .pills a, .hero .pills button').forEach(b => {
    b.classList.add('magnet');
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  // glass back to top button
  const t = document.createElement('button'); t.className = 'totop glass'; t.setAttribute('aria-label', 'Back to top'); t.textContent = '↑';
  t.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); document.body.appendChild(t);
  addEventListener('scroll', () => t.classList.toggle('on', scrollY > 700), { passive: true });
})();

/* side project intro dialogs */
(() => {
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
    const d = document.getElementById(b.dataset.open); if (d && d.showModal) d.showModal();
  }));
  document.querySelectorAll('.sp-dialog').forEach(d => {
    d.querySelectorAll('.close, .close-b').forEach(x => x.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  });
})();

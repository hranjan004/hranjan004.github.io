(() => {
  const input = document.getElementById('essay-search');
  if (input) {
    const essays = [...document.querySelectorAll('[data-essay]')];
    input.addEventListener('input', () => {
      const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
      essays.forEach(essay => { essay.hidden = !terms.every(term => essay.dataset.essay.includes(term)); });
      const count = essays.filter(essay => !essay.hidden).length;
      document.getElementById('essay-count').textContent = `${count} of ${essays.length} essays and reflections`;
      document.getElementById('essay-empty').hidden = count !== 0;
    });
  }
  const search = document.getElementById('project-search');
  if (search) {
    const projects = [...document.querySelectorAll('[data-project]')];
    const status = document.getElementById('project-status');
    const stage = document.getElementById('project-stage');
    const filter = () => {
      const terms = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
      projects.forEach(project => {
        project.hidden = !terms.every(term => project.dataset.project.includes(term))
          || (status.value !== '' && project.dataset.status !== status.value)
          || (stage.value !== '' && project.dataset.stage !== stage.value);
      });
      const count = projects.filter(project => !project.hidden).length;
      document.getElementById('project-count').textContent = `${count} of ${projects.length} projects`;
      document.getElementById('project-empty').hidden = count !== 0;
    };
    search.addEventListener('input', filter);
    status.addEventListener('change', filter);
    stage.addEventListener('change', filter);
  }
})();

// Motion: reveals, counters, header state. SVG scenes run only while on screen.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const menu = document.querySelector('[data-menu]'), nav = document.getElementById('site-nav');
  if (menu && nav) {
    const set = open => { menu.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); };
    menu.addEventListener('click', () => set(menu.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  const header = document.querySelector('[data-header]');
  const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  document.querySelectorAll('.squiggle').forEach(el => {
    el.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 14 C 40 4, 70 4, 100 12 S 160 20, 200 10 S 270 2, 296 12"/></svg>');
  });

  const groups = new Map();
  document.querySelectorAll('.reveal').forEach(el => {
    const parent = el.parentElement;
    const n = groups.get(parent) || 0;
    el.style.setProperty('--d', `${Math.min(n, 5) * 0.08}s`);
    groups.set(parent, n + 1);
  });

  const count = el => {
    const target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (reduce) { el.textContent = fmt(target); return; }
    const start = performance.now(), dur = 1600;
    const tick = now => {
      const t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 4);
      el.textContent = fmt(target * e);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const reveals = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      entry.target.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(entry.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));

  const diagrams = [...document.querySelectorAll('svg.topic-visual')];
  const run = (svg, on) => { if (typeof svg.pauseAnimations === 'function') on ? svg.unpauseAnimations() : svg.pauseAnimations(); };
  if (reduce) { diagrams.forEach(svg => run(svg, false)); return; }
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const svgObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.isIntersecting ? seen.add(entry.target) : seen.delete(entry.target);
      run(entry.target, entry.isIntersecting && !document.hidden);
    }));
    diagrams.forEach(svg => svgObserver.observe(svg));
    document.addEventListener('visibilitychange', () => diagrams.forEach(svg => run(svg, !document.hidden && seen.has(svg))));
  }
})();

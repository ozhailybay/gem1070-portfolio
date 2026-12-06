/* GEM1070 portfolio · small progressive enhancements, no dependencies */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- scroll reveals ---------- */
  // A clipped element reports no intersection, so image frames are watched
  // through their parent figure and the class lands on the frame itself.
  const revealTargets = [...document.querySelectorAll('[data-reveal], [data-reveal-img], [data-kolb]')];
  const watchFor = new Map(revealTargets.map((el) => [el.hasAttribute('data-reveal-img') ? el.parentElement : el, el]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        watchFor.get(entry.target)?.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    watchFor.forEach((_, watched) => io.observe(watched));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- top bar: hairline after scroll, active section ---------- */
  const topbar = document.querySelector('[data-topbar]');
  let barTicking = false;
  const updateBar = () => {
    barTicking = false;
    if (topbar) topbar.toggleAttribute('data-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', () => {
    if (!barTicking) { barTicking = true; requestAnimationFrame(updateBar); }
  }, { passive: true });
  updateBar();

  const navLinks = [...document.querySelectorAll('[data-nav]')];
  const tocCurrent = document.querySelector('[data-toc-current]');
  const labels = {
    introduction: '01 Introduction',
    'service-learning': '02 Service & Learning',
    problems: '03 Problems',
    theory: '04 Theory',
    impact: '05 Impact',
    deliverables: 'The work',
    references: 'References',
  };
  const navFor = { deliverables: 'impact' };
  const sections = [...document.querySelectorAll('[data-section]')];

  const setActive = (id) => {
    const navId = navFor[id] || id;
    navLinks.forEach((a) => {
      if (a.dataset.nav === navId) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (tocCurrent) tocCurrent.textContent = id ? labels[id] || 'Contents' : 'Contents';
  };

  if (sections.length && 'IntersectionObserver' in window) {
    const visible = new Map();
    const pick = () => {
      let best = null;
      let bestTop = -Infinity;
      for (const [id, top] of visible) {
        if (top <= window.innerHeight * 0.45 && top > bestTop) { best = id; bestTop = top; }
      }
      setActive(best);
    };
    const sio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
        else visible.delete(e.target.id);
      }
      pick();
    }, { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1], rootMargin: '-60px 0px 0px 0px' });
    sections.forEach((s) => sio.observe(s));

    // keep tops fresh while scrolling inside one tall section
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        for (const id of visible.keys()) {
          const el = document.getElementById(id);
          if (el) visible.set(id, el.getBoundingClientRect().top);
        }
        pick();
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- reading progress fallback (no scroll-driven animations) ---------- */
  const progress = document.querySelector('.progress');
  if (progress && !CSS.supports('animation-timeline: scroll()')) {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    update();
  }

  /* ---------- contents menu ---------- */
  const tocButton = document.querySelector('[data-toc-button]');
  const tocPanel = document.querySelector('[data-toc-panel]');
  if (tocButton && tocPanel) {
    const setOpen = (open) => {
      tocButton.setAttribute('aria-expanded', String(open));
      tocPanel.hidden = !open;
    };
    tocButton.addEventListener('click', () => setOpen(tocPanel.hidden));
    tocPanel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !tocPanel.hidden) { setOpen(false); tocButton.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (!tocPanel.hidden && !e.target.closest('[data-toc]')) setOpen(false);
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', () => setOpen(false));
  }

  /* ---------- ambient reel in the hero ---------- */
  const ambient = document.querySelector('[data-ambient]');
  const ambientToggle = document.querySelector('[data-ambient-toggle]');
  if (ambient) {
    let userPaused = false;
    let reduceMotionOverride = false;
    const saveData = navigator.connection && navigator.connection.saveData;
    const allowed = () => !userPaused && (reduceMotionOverride || (!reduceMotion.matches && !saveData));

    const setPaused = (paused) => {
      if (!ambientToggle) return;
      ambientToggle.setAttribute('aria-pressed', String(paused));
      ambientToggle.setAttribute('aria-label', paused ? 'Play the background video' : 'Pause the background video');
    };

    const tryPlay = () => {
      if (!allowed()) { setPaused(true); return; }
      ambient.preload = 'auto';
      const p = ambient.play();
      if (p && p.catch) p.catch(() => setPaused(true));
      setPaused(false);
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) tryPlay();
        else ambient.pause();
      }, { threshold: 0.2 }).observe(ambient);
    } else {
      tryPlay();
    }

    ambientToggle?.addEventListener('click', () => {
      if (ambient.paused) { userPaused = false; reduceMotionOverride = true; ambient.preload = 'auto'; ambient.play(); setPaused(false); }
      else { userPaused = true; ambient.pause(); setPaused(true); }
    });
    reduceMotion.addEventListener?.('change', () => { if (reduceMotion.matches && !reduceMotionOverride) { ambient.pause(); setPaused(true); } });
  }

  /* ---------- click-to-play players ---------- */
  const players = [...document.querySelectorAll('[data-player]')];
  players.forEach((player) => {
    const video = player.querySelector('video');
    const start = player.querySelector('[data-player-start]');
    if (!video || !start) return;
    start.addEventListener('click', () => {
      // one sound source at a time
      players.forEach((other) => {
        const v = other.querySelector('video');
        if (v && v !== video && !v.paused) v.pause();
      });
      player.classList.add('is-playing');
      video.controls = true;
      video.preload = 'auto';
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
      video.focus({ preventScroll: true });
    });
    video.addEventListener('play', () => {
      players.forEach((other) => {
        const v = other.querySelector('video');
        if (v && v !== video && !v.paused) v.pause();
      });
    });
  });
})();

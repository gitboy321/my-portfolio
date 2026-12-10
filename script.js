/**
 * Portfolio Interaction Engine — Google Antigravity Edition
 * Clean native scrolling, orbital dashed particle field, rainbow prism typers,
 * wavy skill ribbon, filterable project showcase, dual carousels, lightbox,
 * gravity wordmark physics, command palette, and unified light/dark motion.
 */
(() => {
  'use strict';

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
  window.addEventListener('beforeunload', () => {
    window.scrollTo(0, 0);
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) window.scrollTo(0, 0);
  });

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $id = (id) => document.getElementById(id);

  // =========================================================================
  // 1. Toast Notification Helper
  // =========================================================================
  const siteToast = $id('siteToast');
  let toastTimer = null;

  function showToast(message) {
    if (!siteToast || !message) return;
    siteToast.textContent = message;
    siteToast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      siteToast.classList.remove('is-visible');
    }, 2600);
  }

  // =========================================================================
  // 2. Theme Toggle (Identical animations in Light & Dark modes)
  // =========================================================================
  const THEME_KEY = 'ag-portfolio-theme';
  const htmlEl = document.documentElement;
  const themeToggle = $id('themeToggle');

  function syncThemeButton(theme) {
    if (!themeToggle) return;
    const isDark = theme === 'dark';
    const labelEl = themeToggle.querySelector('.theme-label, span:last-child');
    if (labelEl) {
      labelEl.textContent = isDark ? 'Light' : 'Dark';
    }
    themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'
    );
    themeToggle.setAttribute('aria-pressed', String(isDark));
  }

  function applyTheme(theme, announce = false) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    htmlEl.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem(THEME_KEY, resolved);
    } catch (_) {
      /* ignore storage errors */
    }
    syncThemeButton(resolved);
    window.dispatchEvent(
      new CustomEvent('ag-theme-change', { detail: { theme: resolved } })
    );
    if (announce) {
      showToast(
        resolved === 'dark' ? 'Switched to Dark Mode' : 'Switched to Light Mode'
      );
    }
  }

  (() => {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (_) {
      /* ignore */
    }
    const initial =
      saved === 'dark' || saved === 'light'
        ? saved
        : htmlEl.getAttribute('data-theme') || 'light';
    applyTheme(initial, false);
  })();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  // =========================================================================
  // 3. Google Antigravity Morphing Orbital Dashed Particle Canvas
  // =========================================================================
  const heroCanvas = $id('heroParticleCanvas');

  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    const COLORS_LIGHT = ['#2563eb', '#60a5fa', '#1d4ed8', '#3b82f6', '#93c5fd', '#2563eb'];
    const COLORS_DARK = ['#60a5fa', '#2563eb', '#93c5fd', '#dbeafe', '#3b82f6', '#60a5fa'];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let pointer = { x: -9999, y: -9999, active: false, speed: 0, lastX: 0, lastY: 0 };
    let scrollState = { y: window.scrollY || 0, smoothY: window.scrollY || 0, vel: 0 };
    let time = 0;
    let rafId = null;
    let isDarkTheme = htmlEl.getAttribute('data-theme') === 'dark';

    window.addEventListener('ag-theme-change', (e) => {
      isDarkTheme = (e.detail && e.detail.theme) === 'dark';
    });

    function buildParticles() {
      const count = width < 768 ? 54 : 106;
      const cx = width * 0.5;
      const cy = height * 0.46;
      const maxR = Math.hypot(width, height) * 0.52;
      particles = [];

      for (let i = 0; i < count; i++) {
        const ringBias = i < count * 0.72 ? 0.24 + Math.pow(Math.random(), 0.75) * 0.58 : Math.random();
        const radius = Math.max(96, ringBias * maxR);
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.08 + Math.random() * 0.18) * (Math.random() > 0.15 ? 1 : -0.6);
        const colorIdx = i % COLORS_LIGHT.length;
        particles.push({
          angle,
          baseRadius: radius,
          radiusOffset: 0,
          vx: 0,
          vy: 0,
          ox: 0,
          oy: 0,
          orbitSpeed: speed,
          dashLen: 4 + Math.random() * 11,
          dashWidth: 1.5 + Math.random() * 1.4,
          colorIdx,
          phase: Math.random() * Math.PI * 2,
          wobbleAmp: 6 + Math.random() * 18,
          wobbleFreq: 0.6 + Math.random() * 1.4,
          alpha: 0.42 + Math.random() * 0.48,
          cx,
          cy
        });
      }
    }

    function resizeHeroCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      heroCanvas.style.width = `${width}px`;
      heroCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    }

    window.addEventListener('resize', resizeHeroCanvas, { passive: true });
    window.addEventListener(
      'pointermove',
      (e) => {
        const dx = e.clientX - pointer.lastX;
        const dy = e.clientY - pointer.lastY;
        pointer.speed = Math.min(28, Math.hypot(dx, dy));
        pointer.lastX = e.clientX;
        pointer.lastY = e.clientY;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      },
      { passive: true }
    );
    window.addEventListener(
      'pointerleave',
      () => {
        pointer.active = false;
      },
      { passive: true }
    );

    function drawFrame() {
      const targetScroll = window.scrollY || 0;
      scrollState.vel = (targetScroll - scrollState.smoothY) * 0.14;
      scrollState.smoothY += (targetScroll - scrollState.smoothY) * 0.12;
      scrollState.y = targetScroll;

      // Fade out completely once leaving Hero so lower pages stay crisp and distraction-free
      const scrollRatio = Math.min(1, scrollState.smoothY / Math.max(1, height));
      const masterOpacity = Math.max(0, 1 - scrollRatio * 1.48);

      ctx.clearRect(0, 0, width, height);
      if (masterOpacity <= 0.02) {
        if (!prefersReducedMotion) rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const palette = isDarkTheme ? COLORS_DARK : COLORS_LIGHT;
      const cx = width * 0.5;
      const cy = height * 0.46 - scrollRatio * 48;
      const scrollRotation = scrollState.smoothY * 0.00045;
      const dt = prefersReducedMotion ? 0 : 0.016;
      time += dt;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.angle += p.orbitSpeed * dt * 0.35;
        }

        const radialWave =
          Math.sin(time * p.wobbleFreq + p.phase) * p.wobbleAmp +
          Math.cos(p.angle * 3 + time * 0.7) * 8;
        const r = p.baseRadius + radialWave;
        const theta = p.angle + scrollRotation;

        const baseX = cx + Math.cos(theta) * r;
        const baseY = cy + Math.sin(theta) * r * 0.78;

        // Cursor smooth magnetic repulsion & swirl
        if (pointer.active && !prefersReducedMotion) {
          const dx = baseX + p.ox - pointer.x;
          const dy = baseY + p.oy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const repulseRadius = 155;
          if (dist < repulseRadius && dist > 0.5) {
            const force = Math.pow(1 - dist / repulseRadius, 2) * (10 + pointer.speed * 0.35);
            p.vx += (dx / dist) * force * 0.22;
            p.vy += (dy / dist) * force * 0.22;
          }
        }

        // Spring back to natural orbit
        p.vx += -p.ox * 0.045;
        p.vy += -p.oy * 0.045;
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.ox += p.vx;
        p.oy += p.vy;

        const px = baseX + p.ox;
        const py = baseY + p.oy;

        // Tangent capsule angle aligned around vortex center + subtle pointer stretch
        const tangentAngle =
          Math.atan2(py - cy, px - cx) + Math.PI * 0.5 + Math.atan2(p.vy, p.vx) * 0.08;
        const stretch = Math.min(8, Math.abs(scrollState.vel) * 0.16 + Math.hypot(p.vx, p.vy) * 0.35);
        const len = p.dashLen + stretch;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tangentAngle);
        ctx.globalAlpha = p.alpha * masterOpacity;
        ctx.strokeStyle = palette[p.colorIdx];
        ctx.lineWidth = p.dashWidth;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-len * 0.5, 0);
        ctx.lineTo(len * 0.5, 0);
        ctx.stroke();
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    resizeHeroCanvas();
    if (prefersReducedMotion) {
      drawFrame();
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId && !prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    });
  }

  // =========================================================================
  // 4. Collaborate Dark CTA Card Particle Field
  // =========================================================================
  const collabCanvas = $id('collabParticlesCanvas');
  const collabCard = $id('collabCard');

  if (collabCanvas && collabCard) {
    const cctx = collabCanvas.getContext('2d');
    let isCollabDark = htmlEl.getAttribute('data-theme') === 'dark';
    const STAR_DARK_CARD_COLORS = ['#60a5fa', '#dbeafe', '#ffffff'];
    const STAR_LIGHT_CARD_COLORS = ['#60a5fa', '#dbeafe', '#ffffff'];
    window.addEventListener('ag-theme-change', (e) => {
      isCollabDark = (e.detail && e.detail.theme) === 'dark';
    });
    let stars = [];
    let cWidth = 0;
    let cHeight = 0;
    let cRaf = null;
    let cVisible = false;

    function initCollabStars() {
      const rect = collabCard.getBoundingClientRect();
      cWidth = Math.max(300, Math.floor(rect.width));
      cHeight = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      collabCanvas.width = Math.floor(cWidth * dpr);
      collabCanvas.height = Math.floor(cHeight * dpr);
      collabCanvas.style.width = `${cWidth}px`;
      collabCanvas.style.height = `${cHeight}px`;
      cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = [];
      const count = cWidth < 640 ? 48 : 86;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * cWidth,
          y: Math.random() * cHeight,
          r: 0.9 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          colorIdx: i
        });
      }
    }

    function renderCollabStars(now = 0) {
      cctx.clearRect(0, 0, cWidth, cHeight);
      const t = now * 0.002;
      const palette = isCollabDark ? STAR_LIGHT_CARD_COLORS : STAR_DARK_CARD_COLORS;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReducedMotion) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.y < -8) {
            s.y = cHeight + 8;
            s.x = Math.random() * cWidth;
          }
          if (s.x < -8) s.x = cWidth + 8;
          if (s.x > cWidth + 8) s.x = -8;
        }
        const twinkle = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t + s.phase));
        cctx.globalAlpha = twinkle;
        cctx.fillStyle = palette[s.colorIdx % palette.length];
        cctx.beginPath();
        cctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        cctx.fill();
      }
      if (cVisible && !prefersReducedMotion) {
        cRaf = requestAnimationFrame(renderCollabStars);
      } else {
        cRaf = null;
      }
    }

    initCollabStars();
    window.addEventListener('resize', initCollabStars, { passive: true });

    if ('IntersectionObserver' in window) {
      const collabObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            cVisible = entry.isIntersecting;
            if (cVisible && !cRaf) {
              cRaf = requestAnimationFrame(renderCollabStars);
            } else if (!cVisible && cRaf) {
              cancelAnimationFrame(cRaf);
              cRaf = null;
            }
          });
        },
        { threshold: 0.05 }
      );
      collabObs.observe(collabCard);
    } else {
      cVisible = true;
      renderCollabStars();
    }
  }

  // =========================================================================
  // 5. 2-Second 3D Logo Intro + Hero Typing Engine
  // =========================================================================
  const siteIntro = $id('siteIntro');
  const heroTitleText = $id('heroTitleText');
  const heroTitleCursor = $id('heroTitleCursor');
  let heroTypingStarted = false;

  function startHeroTyping() {
    if (heroTypingStarted || !heroTitleText) return;
    heroTypingStarted = true;

    const fullHeroHeadline =
      heroTitleText.dataset.fullText ||
      heroTitleText.textContent.trim() ||
      'Where data meets design and software.';

    if (prefersReducedMotion) {
      heroTitleText.textContent = fullHeroHeadline;
      if (heroTitleCursor) heroTitleCursor.classList.add('is-done');
      return;
    }

    heroTitleText.textContent = '';
    let idx = 0;
    const timer = setInterval(() => {
      idx += 1;
      heroTitleText.textContent = fullHeroHeadline.slice(0, idx);
      if (idx >= fullHeroHeadline.length) {
        clearInterval(timer);
        setTimeout(() => {
          if (heroTitleCursor) heroTitleCursor.classList.add('is-done');
        }, 900);
      }
    }, 30);
  }

  if (siteIntro && !prefersReducedMotion && htmlEl.classList.contains('intro-active')) {
    let introFinished = false;

    const finishIntro = () => {
      if (introFinished) return;
      introFinished = true;
      try {
        localStorage.setItem('ag-portfolio-intro-seen', '1');
      } catch (_) {}
      siteIntro.classList.add('is-opening');
      htmlEl.classList.remove('intro-active', 'hero-text-pending');
      updateScrollChrome();
      setTimeout(startHeroTyping, 340);
      setTimeout(() => {
        siteIntro.classList.add('is-done');
      }, 900);
    };

    // ~2.0s crisp 3D logo showcase before opening curtain into the site
    const introTimer = setTimeout(finishIntro, 1950);
    siteIntro.addEventListener('click', () => {
      clearTimeout(introTimer);
      finishIntro();
    });
    document.addEventListener('keydown', (e) => {
      if (!introFinished && (e.key === 'Escape' || e.key === ' ')) {
        clearTimeout(introTimer);
        finishIntro();
      }
    });
  } else {
    htmlEl.classList.remove('intro-active', 'hero-text-pending');
    if (siteIntro) siteIntro.classList.add('is-done');
    setTimeout(startHeroTyping, 180);
  }

  // Cycling roles inside About Dark Frame
  const typedTextEl = $id('typedText');
  if (typedTextEl) {
    const roles = ['Data Analyst', 'Graphic Designer', 'Software Developer'];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = false;

    if (!prefersReducedMotion) {
      function tickRole() {
        const currentRole = roles[roleIdx];
        if (!deleting) {
          charIdx += 1;
          typedTextEl.textContent = currentRole.slice(0, charIdx);
          if (charIdx >= currentRole.length) {
            deleting = true;
            setTimeout(tickRole, 1800);
            return;
          }
          setTimeout(tickRole, 68);
        } else {
          charIdx -= 1;
          typedTextEl.textContent = currentRole.slice(0, Math.max(0, charIdx));
          if (charIdx <= 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            setTimeout(tickRole, 320);
            return;
          }
          setTimeout(tickRole, 36);
        }
      }
      setTimeout(tickRole, 1600);
    }
  }

  // Scroll-triggered Rainbow Prism Typers
  function initScrollTyper(containerEl, textSelector, speedMs = 24) {
    if (!containerEl) return;
    const targetSpan = containerEl.querySelector(textSelector);
    const caretEl = containerEl.querySelector('.prism-caret');
    if (!targetSpan) return;

    const fullText =
      containerEl.dataset.fullText || targetSpan.textContent.trim();
    if (!fullText) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targetSpan.textContent = fullText;
      if (caretEl) caretEl.classList.add('is-done');
      return;
    }

    targetSpan.textContent = '';
    let hasTyped = false;

    const typerObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasTyped) {
            hasTyped = true;
            typerObs.unobserve(containerEl);
            let i = 0;
            const interval = setInterval(() => {
              i += 1;
              targetSpan.textContent = fullText.slice(0, i);
              if (i >= fullText.length) {
                clearInterval(interval);
                if (caretEl) {
                  setTimeout(() => caretEl.classList.add('is-done'), 1000);
                }
              }
            }, speedMs);
          }
        });
      },
      { threshold: 0.3 }
    );
    typerObs.observe(containerEl);
  }

  initScrollTyper($id('typingStatement'), '.statement-text', 24);
  initScrollTyper($id('collabTyping'), '.collab-typing-text', 36);

  // =========================================================================
  // 6. Native Scroll Progress, Sticky Header, Back to Top, Active Scrollspy
  // =========================================================================
  const scrollProgress = $id('scrollProgress');
  const siteHeader = $id('siteHeader');
  const backToTop = $id('backToTop');
  const navLinksWrap = $id('navLinks');
  const hamburger = $id('hamburger');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const pageRail = $id('pageRail');
  const railDots = pageRail ? Array.from(pageRail.querySelectorAll('.rail-dot')) : [];
  const agPages = Array.from(document.querySelectorAll('.ag-page'));
  const trackedSections = ['home', 'about', 'skills', 'experience', 'projects', 'additional', 'gallery', 'contact', 'collaborate']
    .map((id) => $id(id))
    .filter(Boolean);

  function mapToNavSection(id) {
    if (id === 'additional' || id === 'gallery') return 'projects';
    if (id === 'collaborate') return 'contact';
    return id;
  }

  function mapToRailSection(id) {
    if (id === 'collaborate') return 'contact';
    return id;
  }

  function updateScrollChrome() {
    const y = window.scrollY || 0;
    const vh = Math.max(1, window.innerHeight);
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - vh
    );
    const pct = Math.min(100, Math.max(0, (y / maxScroll) * 100));

    if (scrollProgress) {
      scrollProgress.style.width = `${pct.toFixed(2)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 12);
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', y > 480);
    }

    // Active page based on maximum visible viewport area so current page stays 100% sharp
    let currentId = 'home';
    let maxOverlap = -1;
    for (let i = 0; i < trackedSections.length; i++) {
      const sec = trackedSections[i];
      const rect = sec.getBoundingClientRect();
      const overlap = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
      if (overlap > maxOverlap) {
        maxOverlap = overlap;
        currentId = sec.id;
      }
    }

    const navId = mapToNavSection(currentId);
    const railId = mapToRailSection(currentId);
    navAnchors.forEach((a) => {
      const target = (a.getAttribute('href') || '').slice(1);
      a.classList.toggle('active', target === navId);
    });
    railDots.forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.rail === railId);
    });
    agPages.forEach((pg) => {
      pg.classList.toggle('is-page-active', pg.id === currentId);
    });
  }

  // Directional Sliding Page Transitions for Every Section
  if (agPages.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      agPages.forEach((pg) => pg.classList.add('is-page-entered'));
    } else {
      const pageObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const pg = entry.target;
            if (entry.isIntersecting) {
              pg.classList.add('is-page-entered');
              pg.querySelectorAll('.reveal').forEach((r) => r.classList.add('visible'));
            } else if (pg.id !== 'home') {
              // Reset slide direction strictly when page leaves viewport cleanly so revisiting slides cleanly
              const r = entry.boundingClientRect;
              if (r.top >= window.innerHeight * 0.92 || r.bottom <= window.innerHeight * 0.08) {
                pg.setAttribute('data-slide-dir', r.bottom <= 0 ? 'up' : 'down');
                pg.classList.remove('is-page-entered');
              }
            }
          });
        },
        { threshold: 0.06, rootMargin: '0px 0px -32px 0px' }
      );
      agPages.forEach((pg) => pageObs.observe(pg));
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          updateScrollChrome();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );
  updateScrollChrome();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Mobile Menu Drawer
  function setNavOpen(open) {
    if (!navLinksWrap || !hamburger) return;
    navLinksWrap.classList.toggle('open', open);
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', String(open));
  }

  if (hamburger && navLinksWrap) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      setNavOpen(!navLinksWrap.classList.contains('open'));
    });

    navLinksWrap.addEventListener('click', (e) => {
      if (e.target.closest('a')) setNavOpen(false);
    });

    document.addEventListener('click', (e) => {
      if (
        navLinksWrap.classList.contains('open') &&
        !navLinksWrap.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        setNavOpen(false);
      }
    });
  }

  // Smooth Anchor Scrolls + Resume Highlight Pulse + Download Toast
  const resumesEl = $id('resumes');
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
      const hash = anchor.getAttribute('href');
      if (hash && hash.length > 1) {
        const target = document.querySelector(hash);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: hash === '#resumes' ? 'center' : 'start'
          });
          if (hash === '#resumes' && resumesEl) {
            resumesEl.classList.remove('resume-highlight');
            void resumesEl.offsetWidth;
            resumesEl.classList.add('resume-highlight');
          }
        }
      }
    }

    const dl = e.target.closest('a[download]');
    if (dl) {
      const label =
        dl.getAttribute('aria-label') ||
        dl.textContent.trim().replace(/\s+/g, ' ') ||
        'Resume PDF';
      showToast(`Downloading ${label}...`);
    }
  });

  // =========================================================================
  // 7. Live IST Clock & About Showcase Stats + Education/Sports Switcher
  // =========================================================================
  const heroTime = $id('heroTime');
  if (heroTime) {
    const updateClock = () => {
      try {
        heroTime.textContent = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        }).format(new Date());
      } catch (_) {
        heroTime.textContent = new Date().toLocaleTimeString();
      }
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // Stat count-up animation inside dark showcase card
  const statNums = Array.from(document.querySelectorAll('.sc-stat-num'));
  if (statNums.length) {
    const animateStat = (el) => {
      if (el.dataset.counted) return;
      el.dataset.counted = '1';
      const raw = el.textContent.trim();
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2] || '';
      if (prefersReducedMotion || target <= 0) return;

      const duration = 1100;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const statObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateStat(entry.target);
              statObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      statNums.forEach((s) => statObs.observe(s));
    } else {
      statNums.forEach(animateStat);
    }
  }

  // Education / Sports Switcher
  const aslideBtns = Array.from(document.querySelectorAll('.aslide-btn'));
  const eduSlide = $id('aslide-education');
  const sportsSlide = $id('aslide-sports');

  aslideBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.slide;
      aslideBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (eduSlide) eduSlide.classList.toggle('active', target === 'education');
      if (sportsSlide) sportsSlide.classList.toggle('active', target === 'sports');
    });
  });

  // =========================================================================
  // 8. Wavy Antigravity Skill Ribbon & Tabbed SVG Proficiency Rings
  // =========================================================================
  const iconRibbon = $id('iconRibbon');
  const ribbonCircles = iconRibbon
    ? Array.from(iconRibbon.querySelectorAll('.ribbon-circle'))
    : [];
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = {
    analyst: $id('tab-analyst'),
    designer: $id('tab-designer'),
    developer: $id('tab-developer')
  };

  function animateRings(scopeEl) {
    if (!scopeEl) return;
    const rings = Array.from(scopeEl.querySelectorAll('.ring-fill'));
    rings.forEach((ring) => {
      const radius = parseFloat(ring.getAttribute('r')) || 32;
      const circumference = 2 * Math.PI * radius;
      const card = ring.closest('.skill-card, .skill-ring-wrap');
      const pctNode = card ? card.querySelector('.skill-pct') : null;
      const valText =
        ring.dataset.pct ||
        ring.dataset.percent ||
        (pctNode ? pctNode.textContent : '85');
      const pct = Math.min(100, Math.max(0, parseFloat(String(valText).replace(/[^0-9.]/g, '')) || 85));

      let meterFill = card ? card.querySelector('.skill-meter-fill') : null;
      if (card && !meterFill && card.classList.contains('skill-card')) {
        const meter = document.createElement('div');
        meter.className = 'skill-meter';
        meter.setAttribute('aria-hidden', 'true');
        meterFill = document.createElement('span');
        meterFill.className = 'skill-meter-fill';
        meter.appendChild(meterFill);
        card.appendChild(meter);
      }

      ring.style.strokeDasharray = `${circumference.toFixed(2)}`;
      if (prefersReducedMotion) {
        ring.style.strokeDashoffset = `${(circumference * (1 - pct / 100)).toFixed(2)}`;
        if (meterFill) meterFill.style.width = `${pct}%`;
      } else {
        ring.style.strokeDashoffset = `${circumference.toFixed(2)}`;
        if (meterFill) meterFill.style.width = '0%';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            ring.style.strokeDashoffset = `${(circumference * (1 - pct / 100)).toFixed(2)}`;
            if (meterFill) meterFill.style.width = `${pct}%`;
          });
        });
      }
    });
  }

  // Pre-build meters across all 3 discipline tabs so every skill shows its meter cleanly
  Object.values(tabPanels).forEach((panel) => {
    if (panel) animateRings(panel);
  });

  function activateSkillTab(tabKey, announce = false) {
    if (!tabPanels[tabKey]) return;
    tabBtns.forEach((btn) => {
      const isActive = btn.dataset.tab === tabKey;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    Object.keys(tabPanels).forEach((key) => {
      const panel = tabPanels[key];
      if (!panel) return;
      const active = key === tabKey;
      panel.classList.toggle('active', active);
      if (active) animateRings(panel);
    });
    if (announce) {
      const names = {
        analyst: 'Data Analyst Stack',
        designer: 'Graphic & UI Design Stack',
        developer: 'Software Development Stack'
      };
      showToast(`Viewing ${names[tabKey] || tabKey}`);
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab) activateSkillTab(btn.dataset.tab, false);
    });
  });

  // Scroll-driven sinusoidal wave across the circular skill bouncers (matches Antigravity)
  if (ribbonCircles.length) {
    const updateRibbonWave = () => {
      if (prefersReducedMotion) return;
      const y = window.scrollY || 0;
      const isNarrow = window.innerWidth < 820;
      const amp = isNarrow ? 6 : 14;
      ribbonCircles.forEach((circle, idx) => {
        const hoverShift = circle.dataset.hovered === '1' ? -10 : 0;
        const offset = Math.sin(y * 0.0085 + idx * 0.65) * amp + hoverShift;
        circle.style.transform = `translateY(${offset.toFixed(1)}px)`;
      });
    };

    window.addEventListener(
      'scroll',
      () => requestAnimationFrame(updateRibbonWave),
      { passive: true }
    );
    updateRibbonWave();

    ribbonCircles.forEach((circle) => {
      circle.addEventListener('pointerenter', () => {
        circle.dataset.hovered = '1';
        circle.classList.add('is-touched');
        updateRibbonWave();
      });
      circle.addEventListener('pointerleave', () => {
        circle.dataset.hovered = '0';
        circle.classList.remove('is-touched');
        updateRibbonWave();
      });
      circle.addEventListener('click', () => {
        circle.classList.add('is-touched');
        setTimeout(() => circle.classList.remove('is-touched'), 420);
        const targetTab = circle.dataset.skillTab || circle.dataset.tab;
        if (targetTab) {
          activateSkillTab(targetTab, true);
        }
        const tabBar = document.querySelector('.skills-tabs');
        if (tabBar) {
          tabBar.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'nearest'
          });
        }
      });
    });
  }

  // Trigger initial ring animation when skills section enters viewport
  const initialActivePanel = document.querySelector('.tab-content.active') || tabPanels.analyst;
  if (initialActivePanel && 'IntersectionObserver' in window) {
    const ringObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateRings(document.querySelector('.tab-content.active') || initialActivePanel);
            ringObs.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    ringObs.observe(initialActivePanel);
  } else if (initialActivePanel) {
    animateRings(initialActivePanel);
  }

  // =========================================================================
  // 9. Interactive Project Spotlight + Motion Marquee Filmstrip / Grid + Lightbox
  // =========================================================================
  const projectsGrid = $id('projectsGrid');
  const projSpotlight = $id('projSpotlight');
  const spotlightImg = $id('spotlightImg');
  const spotlightIdx = $id('spotlightIdx');
  const spotlightTag = $id('spotlightTag');
  const spotlightTitle = $id('spotlightTitle');
  const spotlightDesc = $id('spotlightDesc');
  const spotlightStack = $id('spotlightStack');
  const spotlightActions = $id('spotlightActions');
  const spotlightZoomBtn = $id('spotlightZoomBtn');
  const projScrollPrev = $id('projScrollPrev');
  const projScrollNext = $id('projScrollNext');
  const projPageStatus = $id('projPageStatus');
  const projViewAllBtn = $id('projViewAllBtn');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  // Wrap cards in a GPU-accelerated marquee rail inside #projectsGrid
  let marqueeRail = null;
  if (projectsGrid && projectCards.length) {
    marqueeRail = document.createElement('div');
    marqueeRail.className = 'projects-marquee-rail';
    projectCards.forEach((c, idx) => {
      c.dataset.projIdx = String(idx);
      marqueeRail.appendChild(c);
    });
    projectsGrid.appendChild(marqueeRail);
  }

  let activeProjFilter = 'all';
  let activeProjIdx = 0;
  let projGridMode = false;
  let marqueeX = 0;
  let marqueeLoopWidth = 0;
  let marqueePaused = false;
  let marqueeRaf = null;
  let lastMarqueeTime = 0;

  function getMatchedProjects() {
    return projectCards.filter(
      (card) => activeProjFilter === 'all' || card.dataset.cat === activeProjFilter
    );
  }

  function clearMarqueeClones() {
    if (!marqueeRail) return;
    marqueeRail.querySelectorAll('.project-card-clone').forEach((el) => el.remove());
  }

  function attachCardSelectionHandlers(cardEl, originalCard) {
    cardEl.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const matched = getMatchedProjects();
      const idx = matched.indexOf(originalCard);
      if (!projGridMode && idx >= 0) {
        syncSpotlight(idx, true);
        return;
      }
      const visibleItems = collectProjectLightboxItems();
      const foundIdx = visibleItems.findIndex((it) => it.card === originalCard);
      openLightbox(visibleItems, Math.max(0, foundIdx));
    });
  }

  function rebuildMarqueeLoop() {
    if (!marqueeRail || !projectsGrid) return;
    clearMarqueeClones();
    marqueeX = 0;
    marqueeLoopWidth = 0;
    marqueeRail.style.transform = '';

    if (projGridMode || prefersReducedMotion) return;

    const matched = getMatchedProjects();
    if (matched.length < 2) return;

    // Duplicate matched cards once cleanly for seamless infinite motion
    matched.forEach((origCard) => {
      const clone = origCard.cloneNode(true);
      clone.classList.add('project-card-clone');
      clone.setAttribute('aria-hidden', 'true');
      attachCardSelectionHandlers(clone, origCard);
      marqueeRail.appendChild(clone);
    });

    requestAnimationFrame(() => {
      if (!marqueeRail) return;
      marqueeLoopWidth = marqueeRail.scrollWidth / 2;
    });
  }

  function tickMarquee(now) {
    if (!lastMarqueeTime) lastMarqueeTime = now;
    const dt = Math.min(0.05, (now - lastMarqueeTime) / 1000);
    lastMarqueeTime = now;

    if (
      marqueeRail &&
      !projGridMode &&
      !marqueePaused &&
      !prefersReducedMotion &&
      marqueeLoopWidth > 0 &&
      !document.hidden
    ) {
      marqueeX += 38 * dt;
      if (marqueeX >= marqueeLoopWidth) {
        marqueeX -= marqueeLoopWidth;
      }
      marqueeRail.style.transform = `translate3d(${-marqueeX.toFixed(2)}px, 0, 0)`;
    }
    marqueeRaf = requestAnimationFrame(tickMarquee);
  }

  if (projectsGrid) {
    projectsGrid.addEventListener('pointerenter', () => { marqueePaused = true; });
    projectsGrid.addEventListener('pointerleave', () => { marqueePaused = false; });
    projectsGrid.addEventListener('focusin', () => { marqueePaused = true; });
    projectsGrid.addEventListener('focusout', () => { marqueePaused = false; });
  }

  function extractCardData(card) {
    const img = card.querySelector('.project-thumb img');
    const titleEl = card.querySelector('.project-body h3, h3');
    const descEl = card.querySelector('.project-body p, p');
    const tagEl = card.querySelector('.project-tag');
    const stackEls = Array.from(card.querySelectorAll('.stack-chip'));
    const linkEls = Array.from(card.querySelectorAll('.project-links a'));
    const triggerBtn = card.querySelector('.project-showcase-trigger');
    return {
      card,
      tag: tagEl ? tagEl.textContent.trim() : 'Project',
      title: titleEl ? titleEl.textContent.trim() : '',
      desc: descEl ? descEl.textContent.trim() : '',
      imgSrc: img ? img.getAttribute('src') : '',
      imgAlt: img ? img.getAttribute('alt') : '',
      stackHtml: stackEls
        .map((s) => `<span class="stack-chip">${s.textContent.trim()}</span>`)
        .join(''),
      hasExternalLinks: linkEls.length > 0,
      hasShowcaseBtn: Boolean(triggerBtn),
      links: linkEls.map((a) => ({ href: a.href, label: a.textContent.trim() }))
    };
  }

  function syncSpotlight(index, animate = true) {
    const matched = getMatchedProjects();
    if (!matched.length) return;
    activeProjIdx = ((index % matched.length) + matched.length) % matched.length;
    const activeCard = matched[activeProjIdx];
    const data = extractCardData(activeCard);

    if (marqueeRail) {
      Array.from(marqueeRail.querySelectorAll('.project-card')).forEach((c) => {
        c.classList.toggle('is-selected', c.dataset.projIdx === activeCard.dataset.projIdx);
      });
    } else {
      projectCards.forEach((c) => c.classList.toggle('is-selected', c === activeCard));
    }

    if (projSpotlight && animate && !prefersReducedMotion) {
      projSpotlight.classList.remove('is-switching');
      void projSpotlight.offsetWidth;
      projSpotlight.classList.add('is-switching');
    }

    if (spotlightImg) {
      spotlightImg.src = data.imgSrc;
      spotlightImg.alt = data.imgAlt || data.title;
    }
    if (spotlightIdx) spotlightIdx.textContent = String(activeProjIdx + 1).padStart(2, '0');
    if (spotlightTag) spotlightTag.textContent = data.tag;
    if (spotlightTitle) spotlightTitle.textContent = data.title;
    if (spotlightDesc) spotlightDesc.textContent = data.desc;
    if (spotlightStack) spotlightStack.innerHTML = data.stackHtml;

    if (spotlightActions) {
      if (data.hasExternalLinks) {
        spotlightActions.innerHTML = data.links
          .map(
            (lnk, i) =>
              `<a href="${lnk.href}" class="${i === 0 ? 'btn-inverse-pill' : 'btn-inverse-glass'}" target="_blank" rel="noreferrer">${lnk.label}</a>`
          )
          .join('');
      } else {
        spotlightActions.innerHTML =
          '<button type="button" class="btn-inverse-pill spotlight-preview-cta">View Full Preview &nearr;</button>';
        const cta = spotlightActions.querySelector('.spotlight-preview-cta');
        if (cta) {
          cta.addEventListener('click', () => {
            openLightbox(collectProjectLightboxItems(), activeProjIdx);
          });
        }
      }
    }

    if (projPageStatus) {
      projPageStatus.textContent = `${String(activeProjIdx + 1).padStart(2, '0')} / ${String(matched.length).padStart(2, '0')}`;
    }
  }

  function applyProjectFilter(animate = true) {
    const matched = getMatchedProjects();
    projectCards.forEach((card, i) => {
      const show = activeProjFilter === 'all' || card.dataset.cat === activeProjFilter;
      card.classList.toggle('is-hidden', !show);
      card.style.display = show ? '' : 'none';
      card.classList.remove('is-entering');
      if (show && animate && !prefersReducedMotion) {
        card.style.animationDelay = `${(i % 6) * 40}ms`;
        void card.offsetWidth;
        card.classList.add('is-entering');
      }
    });
    rebuildMarqueeLoop();
    if (matched.length) syncSpotlight(0, animate);
  }

  function setProjGridMode(gridOn) {
    projGridMode = gridOn;
    if (projectsGrid) {
      projectsGrid.classList.toggle('projects-grid-mode', gridOn);
      projectsGrid.classList.toggle('projects-strip-mode', !gridOn);
    }
    if (projSpotlight) {
      projSpotlight.hidden = gridOn;
    }
    if (projViewAllBtn) {
      projViewAllBtn.setAttribute('aria-pressed', String(gridOn));
      projViewAllBtn.textContent = gridOn ? 'Spotlight View' : 'Grid View';
    }
    rebuildMarqueeLoop();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProjFilter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      applyProjectFilter(true);
    });
  });

  if (projScrollPrev) {
    projScrollPrev.addEventListener('click', () => {
      syncSpotlight(activeProjIdx - 1, true);
    });
  }
  if (projScrollNext) {
    projScrollNext.addEventListener('click', () => {
      syncSpotlight(activeProjIdx + 1, true);
    });
  }
  if (projViewAllBtn) {
    projViewAllBtn.addEventListener('click', () => {
      setProjGridMode(!projGridMode);
    });
  }
  if (projectsGrid) {
    window.addEventListener(
      'resize',
      () => {
        if (marqueeRail && !projGridMode) {
          marqueeLoopWidth = marqueeRail.scrollWidth / 2;
        }
      },
      { passive: true }
    );
    applyProjectFilter(false);
    setProjGridMode(false);
    if (!prefersReducedMotion && !marqueeRaf) {
      marqueeRaf = requestAnimationFrame(tickMarquee);
    }
  }

  // Lightbox Modal (Shared across Projects, Certificates & Life Gallery)
  const lightboxModal = $id('lightboxModal');
  const lightboxPrev = $id('lightboxPrev');
  const lightboxNext = $id('lightboxNext');
  const lightboxClose = $id('lightboxClose');
  const lightboxTag = $id('lightboxTag');
  const lightboxTitle = $id('lightboxTitle');
  const lightboxImg = $id('lightboxImg');
  const lightboxDesc = $id('lightboxDesc');
  const lightboxLinks = $id('lightboxLinks');

  let lightboxItems = [];
  let lightboxIndex = 0;

  function renderLightboxItem() {
    if (!lightboxModal || !lightboxItems.length) return;
    const item = lightboxItems[lightboxIndex];
    if (lightboxTag) lightboxTag.textContent = item.tag || 'Preview';
    if (lightboxTitle) lightboxTitle.textContent = item.title || '';
    if (lightboxImg) {
      lightboxImg.src = item.imgSrc || '';
      lightboxImg.alt = item.imgAlt || item.title || 'Preview';
    }
    if (lightboxDesc) lightboxDesc.textContent = item.desc || '';
    if (lightboxLinks) {
      lightboxLinks.innerHTML = item.linksHtml || '';
    }
  }

  function openLightbox(items, startIndex = 0) {
    if (!lightboxModal || !items || !items.length) return;
    lightboxItems = items;
    lightboxIndex = ((startIndex % items.length) + items.length) % items.length;
    renderLightboxItem();
    lightboxModal.hidden = false;
    lightboxModal.classList.add('open');
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    lightboxModal.classList.remove('open');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => {
      if (!lightboxItems.length) return;
      lightboxIndex = (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
      renderLightboxItem();
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => {
      if (!lightboxItems.length) return;
      lightboxIndex = (lightboxIndex + 1) % lightboxItems.length;
      renderLightboxItem();
    });
  }
  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  function collectProjectLightboxItems() {
    return projectCards
      .filter((card) => activeProjFilter === 'all' || card.dataset.cat === activeProjFilter)
      .map((card) => {
        const img = card.querySelector('.project-thumb img');
        const titleEl = card.querySelector('.project-body h3, h3');
        const descEl = card.querySelector('.project-body p, p');
        const tagEl = card.querySelector('.project-tag');
        const actionsEl = card.querySelector('.project-links, .project-actions');
        const links = actionsEl
          ? Array.from(actionsEl.querySelectorAll('a'))
              .map((a) => `<a class="btn-secondary-pill" href="${a.href}" target="_blank" rel="noopener noreferrer">${a.textContent.trim()}</a>`)
              .join('')
          : '';
        return {
          card,
          tag: tagEl ? tagEl.textContent.trim() : 'Project',
          title: titleEl ? titleEl.textContent.trim() : '',
          desc: descEl ? descEl.textContent.trim() : '',
          imgSrc: img ? img.src : '',
          imgAlt: img ? img.alt : '',
          linksHtml: links
        };
      });
  }

  if (spotlightZoomBtn) {
    spotlightZoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(collectProjectLightboxItems(), activeProjIdx);
    });
  }
  if (spotlightImg) {
    spotlightImg.addEventListener('click', () => {
      openLightbox(collectProjectLightboxItems(), activeProjIdx);
    });
  }

  projectCards.forEach((card) => {
    attachCardSelectionHandlers(card, card);
  });

  // =========================================================================
  // 10. Dual Scoped Carousels (Certifications + Life Moments Gallery)
  // =========================================================================
  function initCarousel({
    wrapId,
    dotsId,
    thumbsId,
    prevId,
    nextId,
    expandId,
    categoryLabel,
    intervalMs = 5200
  }) {
    const wrap = $id(wrapId);
    if (!wrap) return;

    const slides = Array.from(wrap.querySelectorAll('.slide'));
    const dotsWrap = $id(dotsId);
    const thumbsWrap = $id(thumbsId);
    const prevBtn = $id(prevId);
    const nextBtn = $id(nextId);
    const expandBtn = $id(expandId);
    const stageEl = wrap.closest('.carousel-stage') || wrap.parentElement;

    let progressBar = stageEl
      ? stageEl.querySelector('.carousel-progress-fill')
      : null;
    if (stageEl && !progressBar) {
      const track = document.createElement('div');
      track.className = 'carousel-progress-track';
      progressBar = document.createElement('div');
      progressBar.className = 'carousel-progress-fill';
      track.appendChild(progressBar);
      stageEl.appendChild(track);
    }

    if (!slides.length) return;

    // Build dots & thumbnail buttons dynamically so #slideDots/#galleryDots and #certThumbs/#galleryThumbs work cleanly
    if (dotsWrap && !dotsWrap.children.length) {
      dotsWrap.innerHTML = slides
        .map(
          (_, i) =>
            `<button type="button" class="slide-dot${i === 0 ? ' active' : ''}" aria-label="${categoryLabel} slide ${i + 1}" aria-selected="${i === 0}"></button>`
        )
        .join('');
    }
    if (thumbsWrap && !thumbsWrap.children.length) {
      thumbsWrap.innerHTML = slides
        .map((s, i) => {
          const img = s.querySelector('img');
          const src = img ? img.getAttribute('src') : '';
          const alt = img ? img.getAttribute('alt') : `${categoryLabel} ${i + 1}`;
          return `<button type="button" class="thumb-btn${i === 0 ? ' active' : ''}" aria-label="View ${alt}"><img src="${src}" alt="${alt}" loading="lazy" /></button>`;
        })
        .join('');
    }

    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('button')) : [];
    const thumbs = thumbsWrap ? Array.from(thumbsWrap.querySelectorAll('button')) : [];
    let current = slides.findIndex((s) => s.classList.contains('active'));
    if (current < 0) current = 0;

    let timer = null;
    let isHovered = false;

    function resetProgress() {
      if (!progressBar || prefersReducedMotion) return;
      progressBar.style.transition = 'none';
      progressBar.style.width = '0%';
      void progressBar.offsetWidth;
      progressBar.style.transition = `width ${intervalMs}ms linear`;
      progressBar.style.width = '100%';
    }

    function goTo(index) {
      current = ((index % slides.length) + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === current));
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === current);
        d.setAttribute('aria-selected', String(i === current));
      });
      thumbs.forEach((t, i) => t.classList.toggle('active', i === current));
      resetProgress();
    }

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startAuto() {
      stopAuto();
      if (prefersReducedMotion || isHovered || slides.length < 2) return;
      resetProgress();
      timer = setInterval(() => {
        goTo(current + 1);
      }, intervalMs);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goTo(current - 1);
        startAuto();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goTo(current + 1);
        startAuto();
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goTo(i);
        startAuto();
      });
    });

    thumbs.forEach((thumb, i) => {
      thumb.addEventListener('click', () => {
        goTo(i);
        startAuto();
      });
    });

    const getLightboxList = () =>
      slides.map((s) => {
        const img = s.querySelector('img');
        const cap = s.querySelector('.slide-caption');
        const titleNode = cap ? cap.querySelector('strong, h4, h3') : null;
        return {
          tag: categoryLabel,
          title: titleNode ? titleNode.textContent.trim() : img ? img.alt : categoryLabel,
          desc: cap ? cap.textContent.trim() : '',
          imgSrc: img ? img.src : '',
          imgAlt: img ? img.alt : categoryLabel,
          linksHtml: ''
        };
      });

    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        openLightbox(getLightboxList(), current);
      });
    }

    wrap.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      openLightbox(getLightboxList(), current);
    });

    wrap.addEventListener('pointerenter', () => {
      isHovered = true;
      stopAuto();
    });
    wrap.addEventListener('pointerleave', () => {
      isHovered = false;
      startAuto();
    });

    // Touch swipe
    let touchStartX = 0;
    wrap.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    wrap.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 42) {
          goTo(diff > 0 ? current - 1 : current + 1);
          startAuto();
        }
      },
      { passive: true }
    );

    goTo(current);
    startAuto();
  }

  initCarousel({
    wrapId: 'slideshow',
    dotsId: 'slideDots',
    thumbsId: 'certThumbs',
    prevId: 'slidePrev',
    nextId: 'slideNext',
    expandId: 'certExpandBtn',
    categoryLabel: 'Certification',
    intervalMs: 5000
  });

  initCarousel({
    wrapId: 'gallerySlideshow',
    dotsId: 'galleryDots',
    thumbsId: 'galleryThumbs',
    prevId: 'galleryPrev',
    nextId: 'galleryNext',
    expandId: 'galleryExpandBtn',
    categoryLabel: 'Life Moment',
    intervalMs: 5600
  });

  // =========================================================================
  // 11. Scroll Reveal Observer
  // =========================================================================
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (revealEls.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('visible'));
    } else {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
      );
      revealEls.forEach((el) => revealObs.observe(el));
    }
  }

  // =========================================================================
  // 12. Footer Floating Antigravity Wordmark Physics (Only "B" & "h", Zero Color Shift)
  // =========================================================================
  const gravityWordmark = $id('gravityWordmark');
  if (gravityWordmark && !prefersReducedMotion) {
    const chars = Array.from(gravityWordmark.querySelectorAll('.gw-gravity-key'));
    const charStates = chars.map((el, i) => ({
      el,
      phase: i * 0.58,
      ampY: 5 + (i % 3) * 2.5,
      ampR: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 4) * 0.45),
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      rotImpulse: 0
    }));

    let gwMouse = { x: -9999, y: -9999, active: false };
    let gwVisible = false;
    let gwRaf = null;

    gravityWordmark.addEventListener(
      'pointermove',
      (e) => {
        gwMouse.x = e.clientX;
        gwMouse.y = e.clientY;
        gwMouse.active = true;
      },
      { passive: true }
    );
    gravityWordmark.addEventListener(
      'pointerleave',
      () => {
        gwMouse.active = false;
      },
      { passive: true }
    );

    const triggerGravityImpulse = (targetIdx = -1) => {
      charStates.forEach((s, i) => {
        const dist = targetIdx >= 0 ? Math.abs(i - targetIdx) : 0;
        const boost = targetIdx >= 0 ? Math.max(0.25, 1 - dist * 0.14) : 1;
        s.vy -= (6.5 + Math.random() * 4) * boost;
        s.vx += (Math.random() - 0.5) * 4.5 * boost;
        s.rotImpulse += (Math.random() - 0.5) * 14 * boost;
      });
    };

    chars.forEach((ch, idx) => {
      ch.addEventListener('pointerdown', () => triggerGravityImpulse(idx));
      ch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerGravityImpulse(idx);
        }
      });
    });

    function tickGravityWordmark(now) {
      const t = now * 0.0016;
      for (let i = 0; i < charStates.length; i++) {
        const s = charStates[i];
        const floatY = Math.sin(t + s.phase) * s.ampY;
        const floatRot = Math.cos(t * 0.85 + s.phase) * s.ampR;

        if (gwMouse.active) {
          const rect = s.el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = cx - gwMouse.x;
          const dy = cy - gwMouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 130 && d > 0.5) {
            const f = Math.pow(1 - d / 130, 1.6) * 3.8;
            s.vx += (dx / d) * f;
            s.vy += ((dy / d) - 0.35) * f;
          }
        }

        // Gentle spring restore for weightless zero-G settle
        s.vx += -s.ox * 0.045;
        s.vy += -s.oy * 0.045;
        s.vx *= 0.88;
        s.vy *= 0.88;
        s.ox += s.vx;
        s.oy += s.vy;
        s.rotImpulse *= 0.9;

        const tx = s.ox;
        const ty = s.oy + floatY;
        const rot = floatRot + s.rotImpulse + s.vx * 0.7;
        s.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      }

      if (gwVisible && !document.hidden) {
        gwRaf = requestAnimationFrame(tickGravityWordmark);
      } else {
        gwRaf = null;
      }
    }

    if ('IntersectionObserver' in window) {
      const gwObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            gwVisible = entry.isIntersecting;
            if (gwVisible && !gwRaf) {
              gwRaf = requestAnimationFrame(tickGravityWordmark);
            } else if (!gwVisible && gwRaf) {
              cancelAnimationFrame(gwRaf);
              gwRaf = null;
            }
          });
        },
        { threshold: 0.05 }
      );
      gwObs.observe(gravityWordmark);
    } else {
      gwVisible = true;
      gwRaf = requestAnimationFrame(tickGravityWordmark);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && gwVisible && !gwRaf) {
        gwRaf = requestAnimationFrame(tickGravityWordmark);
      }
    });
  }

  // =========================================================================
  // 13. Copy Email Button & Formspree Contact Form
  // =========================================================================
  const copyEmailBtn = $id('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email =
        copyEmailBtn.dataset.email || 'kumarbharatvgsb321@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email}`);
      } catch (_) {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try {
          document.execCommand('copy');
          showToast(`Copied ${email}`);
        } catch (__) {
          showToast(email);
        }
        document.body.removeChild(tmp);
      }
    });
  }

  const contactForm = $id('contactForm');
  const formSuccess = $id('formSuccess');
  const formError = $id('formError');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formSuccess) formSuccess.hidden = true;
      if (formError) formError.hidden = true;

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const res = await fetch(contactForm.action, {
          method: contactForm.method || 'POST',
          body: new FormData(contactForm),
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          contactForm.reset();
          if (formSuccess) formSuccess.hidden = false;
          showToast('Message sent! Thank you.');
        } else {
          if (formError) formError.hidden = false;
          showToast('Failed to send message.');
        }
      } catch (_) {
        if (formError) formError.hidden = false;
        showToast('Network error sending message.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  // =========================================================================
  // 14. Command Palette (Ctrl+K / Cmd+K / '/')
  // =========================================================================
  const cmdModal = $id('cmdModal');
  const cmdSearchInput = $id('cmdSearchInput');
  const cmdCloseBtn = $id('cmdCloseBtn');
  const cmdList = $id('cmdList');

  const CMD_ITEMS = [
    {
      label: 'Jump to Home',
      hint: '#home',
      run: () => $id('home') && $id('home').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to About & Overview',
      hint: '#about',
      run: () => $id('about') && $id('about').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Technical Capabilities',
      hint: '#skills',
      run: () => $id('skills') && $id('skills').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Experience',
      hint: '#experience',
      run: () => $id('experience') && $id('experience').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Latest Works',
      hint: '#projects',
      run: () => $id('projects') && $id('projects').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Certifications',
      hint: '#additional',
      run: () => $id('additional') && $id('additional').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Life Moments',
      hint: '#gallery',
      run: () => $id('gallery') && $id('gallery').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Contact & CVs',
      hint: '#contact',
      run: () => $id('contact') && $id('contact').scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Toggle Light / Dark Theme',
      hint: 'Theme',
      run: () => {
        const cur = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        applyTheme(cur === 'dark' ? 'light' : 'dark', true);
      }
    },
    {
      label: 'Filter Projects: Data Analyst',
      hint: '9 Projects',
      run: () => {
        const btn = document.querySelector('.filter-btn[data-filter="analyst"]');
        if (btn) btn.click();
        if ($id('projects')) $id('projects').scrollIntoView({ behavior: 'smooth' });
      }
    },
    {
      label: 'Download Data Analyst CV',
      hint: 'PDF',
      run: () => {
        const link = document.querySelector('a[href*="Analyst"][download]');
        if (link) link.click();
      }
    },
    {
      label: 'Copy Email Address',
      hint: 'kumarbharatvgsb321@gmail.com',
      run: () => {
        if (copyEmailBtn) copyEmailBtn.click();
      }
    }
  ];

  let cmdVisible = [];
  let cmdActiveIdx = 0;

  function renderCmdList(query = '') {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    cmdVisible = CMD_ITEMS.filter(
      (item) =>
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
    cmdActiveIdx = 0;

    if (!cmdVisible.length) {
      cmdList.innerHTML = '<li class="cmd-empty">No matching actions found.</li>';
      return;
    }

    cmdList.innerHTML = cmdVisible
      .map(
        (item, idx) =>
          `<li class="cmd-item${idx === 0 ? ' active' : ''}" data-cmd-idx="${idx}" role="option" aria-selected="${idx === 0}">
            <span>${item.label}</span>
            <span class="cmd-item-cat">${item.hint}</span>
          </li>`
      )
      .join('');
  }

  function openCmdModal() {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    cmdModal.classList.add('open');
    cmdModal.setAttribute('aria-hidden', 'false');
    if (cmdSearchInput) {
      cmdSearchInput.value = '';
      renderCmdList('');
      setTimeout(() => cmdSearchInput.focus(), 20);
    } else {
      renderCmdList('');
    }
  }

  function closeCmdModal() {
    if (!cmdModal) return;
    cmdModal.hidden = true;
    cmdModal.classList.remove('open');
    cmdModal.setAttribute('aria-hidden', 'true');
  }

  function runCmdAt(idx) {
    const item = cmdVisible[idx];
    if (!item) return;
    closeCmdModal();
    item.run();
  }

  if (cmdCloseBtn) cmdCloseBtn.addEventListener('click', closeCmdModal);
  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) closeCmdModal();
    });
  }
  if (cmdSearchInput) {
    cmdSearchInput.addEventListener('input', () => renderCmdList(cmdSearchInput.value));
    cmdSearchInput.addEventListener('keydown', (e) => {
      if (!cmdVisible.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdActiveIdx = (cmdActiveIdx + 1) % cmdVisible.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdActiveIdx = (cmdActiveIdx - 1 + cmdVisible.length) % cmdVisible.length;
      } else if (e.key === 'Enter') {
        e.preventDefault();
        runCmdAt(cmdActiveIdx);
        return;
      }
      const rows = Array.from(cmdList.querySelectorAll('.cmd-item'));
      rows.forEach((r, i) => r.classList.toggle('active', i === cmdActiveIdx));
    });
  }
  if (cmdList) {
    cmdList.addEventListener('click', (e) => {
      const li = e.target.closest('.cmd-item');
      if (li && li.dataset.cmdIdx !== undefined) {
        runCmdAt(parseInt(li.dataset.cmdIdx, 10));
      }
    });
  }

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && cmdModal.classList.contains('open')) {
        closeCmdModal();
      } else {
        openCmdModal();
      }
      return;
    }

    if (e.key === '/' && !isInput && (!lightboxModal || !lightboxModal.classList.contains('open'))) {
      e.preventDefault();
      openCmdModal();
      return;
    }

    if (e.key === 'Escape') {
      if (cmdModal && cmdModal.classList.contains('open')) closeCmdModal();
      if (lightboxModal && lightboxModal.classList.contains('open')) closeLightbox();
      if (navLinksWrap && navLinksWrap.classList.contains('open')) setNavOpen(false);
      return;
    }

    if (lightboxModal && lightboxModal.classList.contains('open')) {
      if (e.key === 'ArrowLeft' && lightboxPrev) lightboxPrev.click();
      if (e.key === 'ArrowRight' && lightboxNext) lightboxNext.click();
    }
  });
})();

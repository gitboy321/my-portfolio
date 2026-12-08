/* ===== BHARATH KUMAR — INTERACTIVE ANTIGRAVITY EXPERIENCE SCRIPT ===== */
(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Always start from scratch at top (#home) on every load / refresh
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  window.addEventListener('load', () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      window.location.reload();
    }
  });

  const spaceStartCallbacks = [];
  let spaceStarted = false;

  function isLightTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function revealHeroTexts() {
    document.documentElement.classList.remove('hero-text-pending');
  }

  function startAllSpaceEffects() {
    if (spaceStarted) return;
    spaceStarted = true;
    document.documentElement.classList.remove('hero-bg-pending');
    spaceStartCallbacks.forEach((fn) => fn());
  }

  // ─── 0. HERO INTRO SEQUENCE (0.5s LAG -> TYPE -> +0.5s TEXTS -> +0.5s BG)
  (function initHeroIntroSequence() {
    const titleEl = document.getElementById('heroTitle');
    const textEl = document.getElementById('heroTitleText');
    const cursorEl = document.getElementById('heroTitleCursor');
    const fullSentence = 'Where data meets design and software.';

    if (!titleEl || !textEl || prefersReducedMotion) {
      if (textEl) textEl.textContent = fullSentence;
      cursorEl?.classList.add('is-vanished');
      revealHeroTexts();
      startAllSpaceEffects();
      return;
    }

    textEl.textContent = '';

    // 0.5-second start lag before typing begins
    setTimeout(() => {
      let idx = 0;
      const typeTimer = setInterval(() => {
        idx++;
        textEl.textContent = fullSentence.slice(0, idx);
        if (idx >= fullSentence.length) {
          clearInterval(typeTimer);
          cursorEl?.classList.add('is-vanished');

          // 0.5-second lag for other texts fade arrival
          setTimeout(() => {
            revealHeroTexts();

            // 0.5-second lag after texts for Solar Space background fade arrival
            setTimeout(() => {
              startAllSpaceEffects();
            }, 500);
          }, 500);
        }
      }, 85);
    }, 500);
  })();

  // ─── 1. SVG GRADIENT FOR SKILL RINGS ───────────────────────────────────────
  (function injectRingGradient() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const defsSvg = document.createElementNS(svgNS, 'svg');
    defsSvg.setAttribute('width', '0');
    defsSvg.setAttribute('height', '0');
    defsSvg.style.position = 'absolute';
    defsSvg.setAttribute('aria-hidden', 'true');
    defsSvg.innerHTML = `
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#3279f9"/>
          <stop offset="100%" stop-color="#6d28d9"/>
        </linearGradient>
      </defs>`;
    document.body.appendChild(defsSvg);
  })();

  // ─── 1B. TOAST NOTIFICATION FEEDBACK ───────────────────────────────────────
  const siteToast = document.getElementById('siteToast');
  let toastTimer = null;
  function showToast(msg) {
    if (!siteToast || !msg) return;
    siteToast.textContent = msg;
    siteToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      siteToast.classList.remove('is-visible');
    }, 2400);
  }

  // ─── 2. THEME TOGGLE (DEFAULT: SOLAR SPACE DARK) ──────────────────────────
  const themeToggle = document.getElementById('themeToggle');
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('ag-solar-theme');
  } catch {
    savedTheme = null;
  }
  const initialTheme = savedTheme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', initialTheme);

  themeToggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('ag-solar-theme', next);
    } catch {
      // Ignore storage failures
    }
    window.dispatchEvent(new CustomEvent('ag-theme-change', { detail: { theme: next } }));
    showToast(next === 'light' ? 'Switched to Light Mode' : 'Switched to Dark Mode');
  });

  // ─── 3. RESUME DOWNLOAD TOASTS ─────────────────────────────────────────────
  document.querySelectorAll('a[download]').forEach((cvLink) => {
    cvLink.addEventListener('click', () => {
      const label = cvLink.textContent?.trim() || 'Resume';
      showToast(`Downloading ${label}...`);
    });
  });

  // ─── 4. PERSISTENT FULL-PAGE DYNAMIC SPACE MOTION & COSMIC ANOMALIES ────────
  (function initSpaceField() {
    const canvas = document.getElementById('ambientFieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let camX = 0;
    let camY = 0;
    let targetCamX = 0;
    let targetCamY = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let lastScrollY = window.scrollY;
    let scrollWarp = 0;
    let scrollVel = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'mousemove',
      (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
        targetCamX = (e.clientX / window.innerWidth - 0.5) * 20;
        targetCamY = (e.clientY / window.innerHeight - 0.5) * 14;
      },
      { passive: true }
    );

    // 3D depth stars drifting slowly at rest, surging cleanly on scroll (Dark mode only)
    const starPalette = ['#ffffff', '#dbeafe', '#a5f3fc', '#c7d2fe', '#e9d5ff'];
    function makeDeepStar(randomZ) {
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.08 + Math.random() * 0.92;
      return {
        nx: Math.cos(angle) * spread,
        ny: Math.sin(angle) * spread,
        z: randomZ ? 0.15 + Math.random() * 0.85 : 0.92 + Math.random() * 0.08,
        speed: 0.00014 + Math.random() * 0.00024,
        size: 0.55 + Math.random() * 1.15,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.005 + Math.random() * 0.008,
        color: starPalette[Math.floor(Math.random() * starPalette.length)],
        sx: 0,
        sy: 0,
        ox: 0,
        oy: 0,
        alpha: 0
      };
    }
    const stars = Array.from({ length: 118 }, () => makeDeepStar(true));

    // Subtle cosmic slipstream wisps along far outer margins when scrolling below Home
    const slipStreams = Array.from({ length: 14 }, (_, i) => ({
      side: i % 2 === 0 ? 0.02 + Math.random() * 0.06 : 0.92 + Math.random() * 0.06,
      y: Math.random(),
      len: 26 + Math.random() * 44,
      depth: 0.4 + Math.random() * 0.6,
      hue: i % 3 === 0 ? '56, 189, 248' : i % 3 === 1 ? '167, 139, 250' : '52, 211, 153'
    }));

    function drawCosmicAuroras(t, scrollRatio) {
      // Shift cosmic nebula hues softly as the user scrolls deeper down the site
      const midColor = scrollRatio < 0.45 ? '56, 189, 248' : scrollRatio < 0.78 ? '52, 211, 153' : '99, 102, 241';
      const deepColor = scrollRatio < 0.35 ? '99, 102, 241' : '139, 92, 246';
      const clouds = [
        { x: 0.24, y: 0.2, dx: 0.05, dy: 0.025, s: 0.1, rgb: midColor, alpha: 0.055 },
        { x: 0.56, y: 0.14, dx: 0.04, dy: 0.02, s: -0.08, rgb: deepColor, alpha: 0.042 },
        { x: 0.84, y: 0.24, dx: 0.035, dy: 0.025, s: 0.08, rgb: midColor, alpha: 0.048 },
        { x: 0.16, y: 0.78, dx: 0.04, dy: 0.025, s: -0.09, rgb: deepColor, alpha: 0.05 },
        { x: 0.76, y: 0.82, dx: 0.05, dy: 0.02, s: 0.09, rgb: midColor, alpha: 0.045 }
      ];
      const baseSpan = Math.max(w, h) * 0.28;
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        const cx = (c.x + Math.sin(t * c.s + i) * c.dx) * w;
        const cy = (c.y + Math.cos(t * c.s * 0.8 + i) * c.dy) * h;
        const r = baseSpan * (0.85 + 0.12 * Math.sin(t * 0.14 + i));
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, `rgba(${c.rgb}, ${c.alpha})`);
        grad.addColorStop(0.55, `rgba(${c.rgb}, ${(c.alpha * 0.35).toFixed(4)})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }

    let spaceRafId = null;

    function tick(now) {
      ctx.clearRect(0, 0, w, h);
      if (isLightTheme()) {
        spaceRafId = null;
        return;
      }

      const t = now * 0.001;
      const currentScrollY = window.scrollY;
      const signedDelta = currentScrollY - lastScrollY;
      const scrollDelta = Math.abs(signedDelta);
      lastScrollY = currentScrollY;

      // Smooth responsive scroll velocity & warp boost
      scrollVel += (Math.max(-36, Math.min(36, signedDelta)) - scrollVel) * 0.14;
      scrollWarp += (Math.min(10, scrollDelta * 0.28) - scrollWarp) * 0.12;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const scrollRatio = Math.min(1, currentScrollY / maxScroll);

      camX += (targetCamX - camX) * 0.012;
      camY += (targetCamY - camY) * 0.012;

      // 1. Depth-shifting radial nebula clouds
      drawCosmicAuroras(t, scrollRatio);

      // 2. Subtle outer-margin cosmic slipstream wisps driven smoothly by scroll
      const deepSpaceOpacity = Math.min(1, Math.max(0, (currentScrollY - h * 0.2) / Math.max(1, h * 0.45)));
      if (deepSpaceOpacity > 0.02) {
        for (let i = 0; i < slipStreams.length; i++) {
          const st = slipStreams[i];
          if (!prefersReducedMotion) {
            st.y -= (0.00028 + scrollVel * 0.00055) * st.depth;
            st.y = ((st.y % 1) + 1) % 1;
          }
          const sx = st.side * w - camX * 0.15 * st.depth;
          const sy = st.y * h;
          const dynamicLen = st.len + Math.abs(scrollVel) * 1.9 * st.depth;
          const dir = scrollVel < -1 ? -1 : 1;
          const grad = ctx.createLinearGradient(sx, sy, sx, sy + dynamicLen * dir);
          grad.addColorStop(0, `rgba(${st.hue}, 0)`);
          grad.addColorStop(0.5, `rgba(${st.hue}, ${(0.22 * deepSpaceOpacity).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${st.hue}, 0)`);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + dynamicLen * dir);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // 4. Slow idle 3D stars + lively responsive scroll warp-streaks & vertical parallax
      const visibleWingStars = [];
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const prevZ = s.z;
        if (!prefersReducedMotion) {
          s.z -= s.speed * (1 + scrollWarp * 4.2);
          s.phase += s.twinkle;
          if (s.z <= 0.06) {
            Object.assign(s, makeDeepStar(false));
          }
        }

        const parallaxY = ((currentScrollY * 0.12 * (1.1 - s.z)) % h + h) % h;
        const scale = 0.55 / Math.max(0.06, s.z);
        let px = w * 0.5 + s.nx * w * 0.48 * scale - camX * (1 - s.z);
        let py = ((h * 0.5 + s.ny * h * 0.48 * scale - parallaxY - camY * (1 - s.z)) % h + h) % h;

        if (px < -40 || px > w + 40) {
          Object.assign(s, makeDeepStar(false));
          px = w * 0.5 + s.nx * w * 0.48 * (0.55 / s.z);
          py = h * 0.5 + s.ny * h * 0.48 * (0.55 / s.z);
        }

        const dxMouse = px - pointerX;
        const dyMouse = py - pointerY;
        const distMouse = Math.hypot(dxMouse, dyMouse);
        if (distMouse > 8 && distMouse < 120) {
          const bend = ((120 - distMouse) / 120) * 10;
          px += (dxMouse / distMouse) * bend;
          py += (dyMouse / distMouse) * bend;
        }

        const distCenterX = Math.abs(px - w * 0.5) / (w * 0.5);
        const distCenterY = Math.abs(py - h * 0.5) / (h * 0.5);
        const centerDist = Math.hypot(distCenterX * 0.9, distCenterY * 0.55);
        const centerFade = 0.14 + 0.86 * Math.min(1, centerDist * 1.15);

        const depthFade = Math.min(1, (1 - s.z) * 2.2);
        const twinkle = 0.65 + 0.35 * Math.sin(s.phase);
        const alpha = depthFade * twinkle * centerFade * 0.82;

        s.sx = px;
        s.sy = py;
        s.alpha = alpha;

        // Visible smooth starlight streaks on active scrolling
        const streakPower = scrollWarp * (1.05 - s.z) * centerFade;
        if (streakPower > 0.65 && prevZ > s.z) {
          const tailY = py + scrollVel * 1.45 * (1.05 - s.z);
          const prevScale = 0.55 / Math.min(1, prevZ + scrollWarp * 0.008);
          const ox = w * 0.5 + s.nx * w * 0.48 * prevScale - camX * (1 - s.z);
          const oy = tailY;
          ctx.globalAlpha = Math.min(0.9, alpha * 0.85);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(0.75, s.size * (1.15 - s.z * 0.5));
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(px, py, s.size * (1.25 - s.z * 0.65), 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
        }

        if (centerFade > 0.52 && alpha > 0.18) {
          visibleWingStars.push(s);
        }
      }

      // 4. Subtle outer constellation filaments
      ctx.lineWidth = 0.6;
      for (let i = 0; i < visibleWingStars.length; i++) {
        const a = visibleWingStars[i];
        let links = 0;
        for (let j = i + 1; j < visibleWingStars.length && links < 2; j++) {
          const b = visibleWingStars[j];
          const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (d < 92) {
            links++;
            const linkAlpha = (1 - d / 92) * 0.16 * Math.min(a.alpha, b.alpha);
            ctx.globalAlpha = linkAlpha;
            ctx.strokeStyle = '#93c5fd';
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        spaceRafId = requestAnimationFrame(tick);
      } else {
        spaceRafId = null;
      }
    }

    function ensureSpaceLoop() {
      if (isLightTheme()) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      if (!spaceRafId) {
        spaceRafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('ag-theme-change', ensureSpaceLoop);

    if (prefersReducedMotion) {
      ensureSpaceLoop();
    } else {
      spaceStartCallbacks.push(ensureSpaceLoop);
    }
  })();

  // ─── 5. CARD CURSOR SPOTLIGHT, ANIMATED STATS & RESUME HIGHLIGHT ───────────
  (function initCardSpotlight() {
    const cards = Array.from(document.querySelectorAll('.exp-box, .project-card, .skill-card, .contact-card-xl'));
    cards.forEach((card) => {
      card.classList.add('spotlight-card');
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        },
        { passive: true }
      );
    });
  })();

  (function initStatCounters() {
    const statEls = Array.from(document.querySelectorAll('.sc-stat-num'));
    if (!statEls.length || prefersReducedMotion) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          obs.unobserve(el);

          const raw = el.textContent.trim();
          const match = raw.match(/^(\d+)(.*)$/);
          if (!match) return;
          const target = parseInt(match[1], 10);
          const suffix = match[2] || '';
          const duration = 900;
          const start = performance.now();

          function step(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${Math.round(eased * target)}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.4 }
    );
    statEls.forEach((el) => obs.observe(el));
  })();

  const resumesBox = document.getElementById('resumes');
  document.querySelectorAll('a[href="#resumes"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!resumesBox) return;
      resumesBox.classList.remove('resume-highlight');
      void resumesBox.offsetWidth;
      resumesBox.classList.add('resume-highlight');
      setTimeout(() => resumesBox.classList.remove('resume-highlight'), 1800);
    });
  });

  // ─── 6. INTERACTIVE COLOR TOOL RIBBON (TOUCH + SKILL SYNC + WAVE) ──────────
  const ribbonCircles = Array.from(document.querySelectorAll('.ribbon-circle'));
  ribbonCircles.forEach((circle) => {
    circle.addEventListener('pointerdown', () => {
      ribbonCircles.forEach((c) => {
        if (c !== circle) c.classList.remove('is-touched');
      });
      circle.classList.toggle('is-touched');
    });

    circle.addEventListener('click', () => {
      const targetTab = circle.getAttribute('data-skill-tab');
      const tabBtn = targetTab ? document.querySelector(`.tab-btn[data-tab="${targetTab}"]`) : null;
      const toolName = circle.getAttribute('aria-label') || circle.textContent?.trim() || 'Skill';
      if (tabBtn) {
        tabBtn.click();
        showToast(`${toolName} • ${tabBtn.textContent.trim()} Skills`);
      }
    });
  });

  function updateRibbonWave() {
    if (prefersReducedMotion || !ribbonCircles.length) return;
    const phase = window.scrollY * 0.008;
    ribbonCircles.forEach((circle, idx) => {
      if (circle.matches(':hover') || circle.classList.contains('is-touched')) {
        circle.style.transform = '';
        return;
      }
      const y = Math.sin(phase + idx * 0.65) * 10;
      circle.style.transform = `translateY(${y.toFixed(1)}px)`;
    });
  }

  // ─── 7. SCROLL PROGRESS, CACHED NAV ACTIVE & BACK TO TOP (RAF-THROTTLED) ───
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = document.querySelectorAll('.nav-links a');
  const backToTop = document.getElementById('backToTop');
  const navSectionMap = {
    home: '#home',
    about: '#home',
    experience: '#experience',
    skills: '#experience',
    projects: '#experience',
    additional: '#experience',
    gallery: '#experience',
    contact: '#contact'
  };

  let cachedDocHeight = 1;
  let cachedOffsets = [];

  function cacheScrollMetrics() {
    cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    cachedOffsets = sections.map((sec) => ({
      id: sec.getAttribute('id') || '',
      top: sec.offsetTop - 160
    }));
  }

  cacheScrollMetrics();
  window.addEventListener('resize', cacheScrollMetrics, { passive: true });
  window.addEventListener('load', cacheScrollMetrics, { passive: true });

  let scrollRafPending = false;
  function applyScrollUpdates() {
    scrollRafPending = false;
    const scrollTop = window.scrollY;
    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / cachedDocHeight) * 100)}%`;
    }

    backToTop?.classList.toggle('visible', scrollTop > 480);
    updateRibbonWave();

    let current = 'home';
    for (let i = 0; i < cachedOffsets.length; i++) {
      if (scrollTop >= cachedOffsets[i].top) {
        current = cachedOffsets[i].id || current;
      }
    }
    const activeHref = navSectionMap[current] || '#home';
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === activeHref);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollRafPending) {
        scrollRafPending = true;
        requestAnimationFrame(applyScrollUpdates);
      }
    },
    { passive: true }
  );
  applyScrollUpdates();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ─── 8. MOBILE HAMBURGER MENU ──────────────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navLinksEl = document.getElementById('navLinks');

  if (hamburger && navLinksEl) {
    function closeMobileNav() {
      navLinksEl.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    }

    hamburger.addEventListener('click', () => {
      const open = navLinksEl.classList.toggle('open');
      hamburger.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });

    navLinksEl.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('click', (e) => {
      if (!navLinksEl.classList.contains('open')) return;
      if (navLinksEl.contains(e.target) || hamburger.contains(e.target)) return;
      closeMobileNav();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinksEl.classList.contains('open')) {
        closeMobileNav();
      }
    });
  }

  // ─── 9. LIVE BENGALURU IST CLOCK ───────────────────────────────────────────
  const heroTimeEl = document.getElementById('heroTime');
  function updateClock() {
    if (!heroTimeEl) return;
    try {
      const t = new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      heroTimeEl.textContent = `${t} IST`;
    } catch {
      heroTimeEl.textContent = 'IST';
    }
  }
  updateClock();
  setInterval(updateClock, 15000);

  // ─── 10. TYPING LOOP + SYNCED ROLE CHIPS ───────────────────────────────────
  const roles = ['Data Analyst', 'Graphic Designer', 'Software Developer'];
  const typedText = document.getElementById('typedText');
  const roleChips = document.querySelectorAll('.brole');
  let roleIdx = 0;
  let charIdx = 0;
  let deleting = false;

  function syncRoleChips(index) {
    roleChips.forEach((chip, i) => {
      chip.classList.toggle('active', i === index);
    });
  }

  function runRoleType() {
    if (!typedText || prefersReducedMotion) return;

    const word = roles[roleIdx];
    let wait = 140;

    if (!deleting) {
      typedText.textContent = word.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === word.length) {
        deleting = true;
        wait = 2400;
      }
    } else {
      typedText.textContent = word.slice(0, charIdx - 1);
      charIdx--;
      wait = 75;
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        syncRoleChips(roleIdx);
        wait = 450;
      }
    }
    setTimeout(runRoleType, wait);
  }
  runRoleType();

  roleChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const tab = chip.getAttribute('data-skill-jump');
      const targetBtn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
      if (targetBtn) targetBtn.click();
    });
  });

  const statementEl = document.getElementById('typingStatement');
  if (statementEl && !prefersReducedMotion) {
    const fullText = statementEl.getAttribute('data-full-text') || '';
    const span = statementEl.querySelector('.statement-text');
    let started = false;
    const stmtObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started && span) {
            started = true;
            span.textContent = '';
            let idx = 0;
            const interval = setInterval(() => {
              idx++;
              span.textContent = fullText.slice(0, idx);
              if (idx >= fullText.length) clearInterval(interval);
            }, 58);
            stmtObserver.unobserve(statementEl);
          }
        });
      },
      { threshold: 0.4 }
    );
    stmtObserver.observe(statementEl);
  }

  // Silky-smooth GPU-composited section depth fade (zoom-level safe)
  (function initScrollZoomScenes() {
    const sceneTargets = Array.from(
      document.querySelectorAll(
        '.hero .hero-inner, .about-page-section .page-container, .ribbon-statement-section .statement-wrap, .editorial-section .page-container, .prefooter-section .prefooter-dark-card'
      )
    );
    if (!sceneTargets.length) return;

    if (prefersReducedMotion) {
      sceneTargets.forEach((el) => el.classList.add('scene-active'));
      return;
    }

    sceneTargets.forEach((el) => el.classList.add('zoom-scene-target'));

    function syncVisibleScenes() {
      const vh = window.innerHeight || 800;
      sceneTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const inView = rect.bottom > 20 && rect.top < vh - 20;
        if (inView) {
          el.classList.add('scene-active');
          el.classList.remove('scene-past');
        } else if (rect.bottom <= 20) {
          el.classList.remove('scene-active');
          el.classList.add('scene-past');
        } else {
          el.classList.remove('scene-active');
          el.classList.remove('scene-past');
        }
      });
    }

    const sceneObserver = new IntersectionObserver(
      () => syncVisibleScenes(),
      { threshold: [0.01, 0.15] }
    );

    sceneTargets.forEach((el) => sceneObserver.observe(el));
    window.addEventListener('resize', syncVisibleScenes, { passive: true });
    syncVisibleScenes();
  })();

  // ─── 11. EDUCATION / SPORTS SWITCHER ───────────────────────────────────────
  const aslideBtns = document.querySelectorAll('.aslide-btn');
  const aslidePanels = document.querySelectorAll('.aslide-content');

  aslideBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-slide');
      aslideBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      aslidePanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === `aslide-${target}`);
      });
    });
  });

  // ─── 12. SKILLS TABS & SVG RINGS ───────────────────────────────────────────
  const CIRCUMFERENCE = 2 * Math.PI * 32;

  function animateRingsIn(fills) {
    fills.forEach((fill) => {
      const pct = parseFloat(fill.getAttribute('data-pct') || '0') / 100;
      const offset = CIRCUMFERENCE * (1 - pct);
      fill.style.transition = 'none';
      fill.style.strokeDashoffset = String(CIRCUMFERENCE);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          fill.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(0.22,1,0.36,1) 0.1s';
          fill.style.strokeDashoffset = String(offset);
        });
      });
    });
  }

  document.querySelectorAll('.ring-fill').forEach((fill) => {
    fill.style.strokeDasharray = String(CIRCUMFERENCE);
    fill.style.strokeDashoffset = String(CIRCUMFERENCE);
  });

  const ringObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateRingsIn(entry.target.querySelectorAll('.ring-fill'));
          ringObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  document.querySelectorAll('.tab-content').forEach((tab) => ringObserver.observe(tab));

  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      tabContents.forEach((tc) => {
        const isTarget = tc.id === `tab-${target}`;
        tc.classList.toggle('active', isTarget);
        if (isTarget) {
          tc.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
          animateRingsIn(tc.querySelectorAll('.ring-fill'));
        }
      });
    });
  });

  // ─── 13. PROJECTS FILTER ───────────────────────────────────────────────────
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      projectCards.forEach((card) => {
        const show = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('hidden', !show);
        if (show) card.classList.add('visible');
      });
    });
  });

  // ─── 14. LIGHTBOX MODAL WITH PREV/NEXT NAVIGATION & SCROLL LOCK ────────────
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxTag = document.getElementById('lightboxTag');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxLinks = document.getElementById('lightboxLinks');
  let lastFocused = null;
  let lightboxItems = [];
  let lightboxIndex = 0;

  function renderLightboxItem(item) {
    if (!item) return;
    lightboxTag.textContent = item.tag || 'Preview';
    lightboxTitle.textContent = item.title || '';
    lightboxImg.src = item.src || '';
    lightboxImg.alt = item.alt || item.title || '';
    lightboxDesc.textContent = item.desc || '';
    lightboxDesc.style.display = item.desc ? 'block' : 'none';

    lightboxLinks.innerHTML = '';
    (item.links || []).forEach(({ label, href, ghost }) => {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.className = ghost ? 'btn-secondary-glass' : 'btn-primary-pill';
      a.textContent = label;
      lightboxLinks.appendChild(a);
    });
    lightboxLinks.style.display = item.links?.length ? 'flex' : 'none';

    const showNav = lightboxItems.length > 1;
    if (lightboxPrev) lightboxPrev.hidden = !showNav;
    if (lightboxNext) lightboxNext.hidden = !showNav;
  }

  function openLightbox(itemOrList, triggerEl, startIndex = 0) {
    if (!lightboxModal) return;
    lastFocused = triggerEl || document.activeElement;
    if (Array.isArray(itemOrList)) {
      lightboxItems = itemOrList;
      lightboxIndex = Math.max(0, Math.min(startIndex, itemOrList.length - 1));
    } else {
      lightboxItems = [itemOrList];
      lightboxIndex = 0;
    }

    renderLightboxItem(lightboxItems[lightboxIndex]);
    lightboxModal.hidden = false;
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function stepLightbox(delta) {
    if (lightboxItems.length <= 1) return;
    lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    renderLightboxItem(lightboxItems[lightboxIndex]);
  }

  function closeLightbox() {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  lightboxPrev?.addEventListener('click', () => stepLightbox(-1));
  lightboxNext?.addEventListener('click', () => stepLightbox(1));
  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightboxModal || lightboxModal.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  function buildProjectItem(card) {
    const img = card.querySelector('.project-thumb img');
    const tag = card.querySelector('.project-tag')?.textContent?.trim() || 'Project';
    const title = card.querySelector('h3')?.textContent?.trim() || '';
    const desc = card.querySelector('.project-body p')?.textContent?.trim() || '';
    const links = Array.from(card.querySelectorAll('.project-links a')).map((a) => ({
      label: a.textContent?.trim() || 'Open',
      href: a.getAttribute('href') || '#',
      ghost: a.classList.contains('text-action-muted')
    }));
    return {
      card,
      tag,
      title,
      src: img?.getAttribute('src') || '',
      alt: img?.getAttribute('alt') || title,
      desc,
      links
    };
  }

  projectCards.forEach((card) => {
    card.querySelectorAll('.project-thumb, .project-showcase-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const visibleItems = Array.from(projectCards)
          .filter((c) => !c.classList.contains('hidden'))
          .map(buildProjectItem);
        const startIdx = Math.max(0, visibleItems.findIndex((item) => item.card === card));
        openLightbox(visibleItems, trigger, startIdx);
      });
    });
  });

  // ─── 15. SCOPED CAROUSELS (CERTIFICATIONS & GALLERY + CLICK/SWIPE) ────────
  function initCarousel({ containerId, dotsId, thumbsId, prevId, nextId, expandId, label }) {
    const container = document.getElementById(containerId);
    const dotsContainer = document.getElementById(dotsId);
    const thumbsContainer = document.getElementById(thumbsId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const expandBtn = document.getElementById(expandId);

    if (!container) return;
    const slides = Array.from(container.querySelectorAll('.slide'));
    if (!slides.length) return;

    let current = 0;
    let timer = null;
    const dots = [];
    const thumbs = [];

    const carouselItems = slides.map((slide, idx) => {
      const img = slide.querySelector('img');
      const caption = slide.querySelector('.slide-caption')?.textContent?.trim() || `${label} ${idx + 1}`;
      return {
        tag: label,
        title: caption,
        src: img?.getAttribute('src') || '',
        alt: img?.getAttribute('alt') || caption
      };
    });

    slides.forEach((slide, idx) => {
      const img = slide.querySelector('img');
      const caption = carouselItems[idx].title;

      img?.addEventListener('click', () => {
        openLightbox(carouselItems, img, current);
      });

      if (dotsContainer) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = idx === 0 ? 'slide-dot active' : 'slide-dot';
        dot.setAttribute('aria-label', `View ${caption}`);
        dot.addEventListener('click', () => goTo(idx));
        dotsContainer.appendChild(dot);
        dots.push(dot);
      }

      if (thumbsContainer && img) {
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = idx === 0 ? 'thumb-btn active' : 'thumb-btn';
        thumbBtn.setAttribute('aria-label', caption);
        const thumbImg = document.createElement('img');
        thumbImg.src = img.getAttribute('src') || '';
        thumbImg.alt = caption;
        thumbBtn.appendChild(thumbImg);
        thumbBtn.addEventListener('click', () => goTo(idx));
        thumbsContainer.appendChild(thumbBtn);
        thumbs.push(thumbBtn);
      }
    });

    const stage = container.closest('.carousel-stage');
    let progressFill = null;
    if (stage) {
      const track = document.createElement('div');
      track.className = 'carousel-progress-track';
      track.setAttribute('aria-hidden', 'true');
      progressFill = document.createElement('div');
      progressFill.className = 'carousel-progress-fill';
      track.appendChild(progressFill);
      stage.appendChild(track);
    }

    function restartProgressBar() {
      if (!progressFill || prefersReducedMotion) return;
      progressFill.style.transition = 'none';
      progressFill.style.width = '0%';
      void progressFill.offsetWidth;
      progressFill.style.transition = 'width 4.8s linear';
      progressFill.style.width = '100%';
    }

    function goTo(index) {
      slides[current].classList.remove('active');
      dots[current]?.classList.remove('active');
      thumbs[current]?.classList.remove('active');

      current = (index + slides.length) % slides.length;

      slides[current].classList.add('active');
      dots[current]?.classList.add('active');
      thumbs[current]?.classList.add('active');
      resetTimer();
    }

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), 4800);
      restartProgressBar();
    }

    prevBtn?.addEventListener('click', () => goTo(current - 1));
    nextBtn?.addEventListener('click', () => goTo(current + 1));

    stage?.addEventListener('mouseenter', () => {
      clearInterval(timer);
      if (progressFill) {
        progressFill.style.transition = 'none';
      }
    });
    stage?.addEventListener('mouseleave', resetTimer);

    // Touch swipe support for mobile carousels
    let touchStartX = 0;
    stage?.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0]?.clientX || 0;
      },
      { passive: true }
    );
    stage?.addEventListener(
      'touchend',
      (e) => {
        const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
        if (Math.abs(dx) > 42) {
          goTo(dx < 0 ? current + 1 : current - 1);
        }
      },
      { passive: true }
    );

    expandBtn?.addEventListener('click', () => {
      openLightbox(carouselItems, expandBtn, current);
    });

    resetTimer();
  }

  initCarousel({
    containerId: 'slideshow',
    dotsId: 'slideDots',
    thumbsId: 'certThumbs',
    prevId: 'slidePrev',
    nextId: 'slideNext',
    expandId: 'certExpandBtn',
    label: 'Certification'
  });

  initCarousel({
    containerId: 'gallerySlideshow',
    dotsId: 'galleryDots',
    thumbsId: 'galleryThumbs',
    prevId: 'galleryPrev',
    nextId: 'galleryNext',
    expandId: 'galleryExpandBtn',
    label: 'Life Moments'
  });

  // ─── 16. EDITORIAL WORDMARK PHYSICS ON FOOTER LETTERS "B" AND "K" ─────────
  (function initBKGravity() {
    const wordmark = document.getElementById('gravityWordmark');
    if (!wordmark || prefersReducedMotion) return;

    const gravityKeys = Array.from(wordmark.querySelectorAll('.gw-gravity-key'));
    if (!gravityKeys.length) return;

    const bodies = gravityKeys.map((el) => ({
      el,
      y: 0,
      vy: 0,
      active: false
    }));

    let rafId = null;

    function tickPhysics() {
      let anyActive = false;

      bodies.forEach((b) => {
        if (!b.active) return;
        b.vy += 0.38;
        b.y += b.vy;

        if (b.y >= 0) {
          b.y = 0;
          if (Math.abs(b.vy) > 1.0) {
            b.vy = -b.vy * 0.42;
          } else {
            b.vy = 0;
            b.active = false;
            b.el.style.transform = '';
            return;
          }
        }
        anyActive = true;
        b.el.style.transform = `translate3d(0, ${b.y.toFixed(2)}px, 0)`;
      });

      if (anyActive) {
        rafId = requestAnimationFrame(tickPhysics);
      } else {
        rafId = null;
      }
    }

    function startLoop() {
      if (!rafId) rafId = requestAnimationFrame(tickPhysics);
    }

    function launchBody(b, power = 6) {
      b.active = true;
      b.vy = -power;
      startLoop();
    }

    bodies.forEach((b) => {
      b.el.addEventListener('pointerenter', () => launchBody(b, 5.2));
      b.el.addEventListener('pointerdown', () => launchBody(b, 7.2));
      b.el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          launchBody(b, 7.2);
        }
      });
    });

    let droppedOnce = false;
    const footerObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !droppedOnce) {
            droppedOnce = true;
            bodies.forEach((b, idx) => {
              b.active = true;
              b.y = -42 - idx * 14;
              b.vy = 1.2;
            });
            startLoop();
            footerObs.unobserve(wordmark);
          }
        });
      },
      { threshold: 0.15 }
    );
    footerObs.observe(wordmark);
  })();

  // ─── 16B. REFINED HEADING & METRIC ENTRANCE (DARK & LIGHT) ────────────────
  (function initLandmarkTextReveal() {
    if (prefersReducedMotion) return;

    const dropTargets = Array.from(
      document.querySelectorAll('.section-heading, .prefooter-heading, #typingStatement, .sc-stat-num')
    );

    if (dropTargets.length) {
      dropTargets.forEach((el) => el.classList.add('gravity-drop-target'));

      const dropObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-gravity-settled');
              dropObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.18 }
      );
      dropTargets.forEach((el) => dropObserver.observe(el));
    }
  })();

  // ─── 17. SCROLL REVEAL (ZOOM-LEVEL SAFE) ──────────────────────────────────
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01 }
  );

  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 5) * 0.04}s`;
    revealObserver.observe(el);
  });

  function checkVisibleReveals() {
    const vh = window.innerHeight || 800;
    revealEls.forEach((el) => {
      if (el.classList.contains('visible')) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        el.classList.add('visible');
        revealObserver.unobserve(el);
      }
    });
  }
  window.addEventListener('resize', checkVisibleReveals, { passive: true });
  checkVisibleReveals();

  // ─── 18. COPY EMAIL & FORMSPREE CONTACT FORM ───────────────────────────────
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  let copyTimer = null;
  copyEmailBtn?.addEventListener('click', async () => {
    const email = copyEmailBtn.getAttribute('data-email') || 'kumarbharatvgsb321@gmail.com';
    let ok = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(email);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }
    copyEmailBtn.textContent = ok ? 'Copied!' : 'Email ready';
    if (ok) showToast(`Copied ${email}`);
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyEmailBtn.textContent = 'Copy';
    }, 2000);
  });

  // ─── 19. HERO CURSOR HALO & MAGNETIC CTA PILLS ─────────────────────────────
  (function initHeroHaloAndMagnets() {
    if (prefersReducedMotion) return;
    const heroEl = document.getElementById('home');
    heroEl?.addEventListener(
      'pointermove',
      (e) => {
        const rect = heroEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        heroEl.style.setProperty('--hero-mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        heroEl.style.setProperty('--hero-my', `${(e.clientY - rect.top).toFixed(1)}px`);
      },
      { passive: true }
    );

    const magnets = document.querySelectorAll('.btn-primary-pill, .btn-secondary-glass, .btn-inverse-pill, .btn-nav-primary');
    magnets.forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  })();

  // ─── 20. QUICK COMMAND PALETTE (CTRL+K / CMD+K / /) ────────────────────────
  (function initCommandPalette() {
    const modal = document.getElementById('cmdModal');
    const input = document.getElementById('cmdSearchInput');
    const list = document.getElementById('cmdList');
    const closeBtn = document.getElementById('cmdCloseBtn');
    if (!modal || !input || !list) return;

    function scrollToSection(selector) {
      const target = document.querySelector(selector);
      target?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    const commands = [
      { label: 'Go to Home', cat: 'Navigate', run: () => scrollToSection('#home') },
      { label: 'Go to About & Showcase', cat: 'Navigate', run: () => scrollToSection('#about') },
      { label: 'Go to Work Experience', cat: 'Navigate', run: () => scrollToSection('#experience') },
      { label: 'Go to Skills Matrix', cat: 'Navigate', run: () => scrollToSection('#skills') },
      { label: 'Go to Featured Projects', cat: 'Navigate', run: () => scrollToSection('#projects') },
      { label: 'Go to Certifications', cat: 'Navigate', run: () => scrollToSection('#additional') },
      { label: 'Go to Life Moments Gallery', cat: 'Navigate', run: () => scrollToSection('#gallery') },
      { label: 'Go to Contact & Message Form', cat: 'Navigate', run: () => scrollToSection('#contact') },
      {
        label: 'Filter Projects: Data Analyst',
        cat: 'Filter',
        run: () => {
          document.querySelector('.filter-btn[data-filter="analyst"]')?.click();
          scrollToSection('#projects');
        }
      },
      {
        label: 'Filter Projects: Graphic Design',
        cat: 'Filter',
        run: () => {
          document.querySelector('.filter-btn[data-filter="designer"]')?.click();
          scrollToSection('#projects');
        }
      },
      {
        label: 'Filter Projects: Developer',
        cat: 'Filter',
        run: () => {
          document.querySelector('.filter-btn[data-filter="developer"]')?.click();
          scrollToSection('#projects');
        }
      },
      {
        label: 'Switch Dark / Light Theme',
        cat: 'Action',
        run: () => themeToggle?.click()
      },
      {
        label: 'Copy Email Address',
        cat: 'Action',
        run: () => copyEmailBtn?.click()
      },
      {
        label: 'Download Data Analyst CV',
        cat: 'Resume',
        run: () => document.querySelector('a[href$="S_Bharath_Kumar_Data_Analyst.pdf"]')?.click()
      },
      {
        label: 'Download Developer CV',
        cat: 'Resume',
        run: () => document.querySelector('a[href$="S.BharathKumar_Developer.pdf"]')?.click()
      },
      {
        label: 'Download Designer CV',
        cat: 'Resume',
        run: () => document.querySelector('a[href$="Bharath_Designs_.pdf"]')?.click()
      },
      {
        label: 'Open GitHub Profile',
        cat: 'External',
        run: () => window.open('https://github.com/gitboy321', '_blank', 'noreferrer')
      },
      {
        label: 'Open LinkedIn Profile',
        cat: 'External',
        run: () => window.open('https://www.linkedin.com/in/s-bharath-kumar-467319443/', '_blank', 'noreferrer')
      }
    ];

    let filtered = commands.slice();
    let selectedIdx = 0;

    function renderList() {
      list.innerHTML = '';
      if (!filtered.length) {
        const empty = document.createElement('li');
        empty.className = 'cmd-empty';
        empty.textContent = 'No matching commands found.';
        list.appendChild(empty);
        return;
      }

      filtered.forEach((cmd, idx) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = idx === selectedIdx ? 'cmd-item is-selected' : 'cmd-item';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(idx === selectedIdx));

        const titleSpan = document.createElement('span');
        titleSpan.textContent = cmd.label;
        const catSpan = document.createElement('span');
        catSpan.className = 'cmd-item-cat';
        catSpan.textContent = cmd.cat;

        btn.appendChild(titleSpan);
        btn.appendChild(catSpan);
        btn.addEventListener('click', () => executeCommand(idx));
        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    function openPalette() {
      input.value = '';
      filtered = commands.slice();
      selectedIdx = 0;
      renderList();
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => input.focus());
    }

    function closePalette() {
      if (modal.hidden) return;
      modal.hidden = true;
      modal.setAttribute('aria-hidden', 'true');
      if (lightboxModal?.hidden !== false) {
        document.body.style.overflow = '';
      }
    }

    function executeCommand(idx) {
      const cmd = filtered[idx];
      closePalette();
      cmd?.run();
    }

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = q
        ? commands.filter((c) => `${c.label} ${c.cat}`.toLowerCase().includes(q))
        : commands.slice();
      selectedIdx = 0;
      renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (!filtered.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % filtered.length;
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        renderList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(selectedIdx);
      }
    });

    closeBtn?.addEventListener('click', closePalette);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePalette();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.hidden) openPalette();
        else closePalette();
      } else if (e.key === '/' && modal.hidden && !e.target.closest('input, textarea, select')) {
        e.preventDefault();
        openPalette();
      } else if (e.key === 'Escape' && !modal.hidden) {
        closePalette();
      }
    });
  })();

  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const formError = document.getElementById('formError');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formSuccess) formSuccess.style.display = 'none';
      if (formError) formError.style.display = 'none';

      const data = new FormData(contactForm);
      const btn = contactForm.querySelector('button[type="submit"]');
      if (!btn) return;
      const original = btn.textContent;
      btn.textContent = 'Sending…';
      btn.disabled = true;

      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          if (formSuccess) formSuccess.style.display = 'block';
          contactForm.reset();
          btn.textContent = 'Sent';
        } else {
          if (formError) formError.style.display = 'block';
          btn.textContent = original;
          btn.disabled = false;
        }
      } catch {
        if (formError) formError.style.display = 'block';
        btn.textContent = original;
        btn.disabled = false;
      }
    });
  }
})();

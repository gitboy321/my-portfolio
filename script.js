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

  // ─── 0. HERO INTRO SEQUENCE (1.5s LAG -> SLOW TYPE -> +0.5s TEXTS -> +0.5s BG)
  (function initHeroIntroSequence() {
    const titleEl = document.getElementById('heroTitle');
    const textEl = document.getElementById('heroTitleText');
    const cursorEl = document.getElementById('heroTitleCursor');
    const fullSentence = 'Where data meets design and software.';

    if (!titleEl || !textEl || prefersReducedMotion || isLightTheme()) {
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
  });

  // ─── 3. DISMISSIBLE ANNOUNCEMENT BAR ───────────────────────────────────────
  const announcementBar = document.getElementById('announcementBar');
  const announcementClose = document.getElementById('announcementClose');
  announcementClose?.addEventListener('click', () => {
    announcementBar?.classList.add('hidden');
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

    // 3D depth stars drifting slowly through deep space (Dark mode only)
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
        alpha: 0
      };
    }
    const stars = Array.from({ length: 112 }, () => makeDeepStar(true));

    // Tiny motes spiraling very slowly into the gravitational singularity (upper-right outer margin)
    const vortexMotes = Array.from({ length: 24 }, (_, i) => ({
      angle: (i / 24) * Math.PI * 2 + Math.random() * 0.3,
      dist: 18 + Math.random() * 44,
      speed: 0.004 + Math.random() * 0.005,
      size: 0.8 + Math.random() * 1.1,
      color: i % 2 === 0 ? '#38bdf8' : '#a78bfa'
    }));

    // Expanding spacetime gravitational waves / pulsar signals
    const pulses = [];
    let lastPulse = 0;

    // Interactive pulse when user clicks open space background (Dark mode only)
    document.addEventListener('click', (e) => {
      if (prefersReducedMotion || isLightTheme()) return;
      if (e.target.closest('a, button, input, textarea, select, .project-card, .lightbox-dialog')) return;
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        r: 6,
        maxR: 190,
        alpha: 0.28,
        color: '56, 189, 248'
      });
    });

    // Rare slow space comets
    const meteors = [];
    let lastMeteor = 0;

    function drawCosmicAuroras(t) {
      // Soft slowly drifting radial nebula clouds (zero polygon edges on pure black)
      const clouds = [
        { x: 0.24, y: 0.2, dx: 0.05, dy: 0.025, s: 0.1, rgb: '56, 189, 248', alpha: 0.06 },
        { x: 0.56, y: 0.14, dx: 0.04, dy: 0.02, s: -0.08, rgb: '99, 102, 241', alpha: 0.045 },
        { x: 0.84, y: 0.24, dx: 0.035, dy: 0.025, s: 0.08, rgb: '56, 189, 248', alpha: 0.05 },
        { x: 0.16, y: 0.78, dx: 0.04, dy: 0.025, s: -0.09, rgb: '139, 92, 246', alpha: 0.055 },
        { x: 0.76, y: 0.82, dx: 0.05, dy: 0.02, s: 0.09, rgb: '59, 130, 246', alpha: 0.045 }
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

    function drawGravitationalAnomaly(t, cx, cy, baseR) {
      ctx.save();
      ctx.translate(cx, cy);

      // Outer spacetime lensing halo
      const halo = ctx.createRadialGradient(0, 0, baseR * 0.35, 0, 0, baseR * 2.5);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.11)');
      halo.addColorStop(0.45, 'rgba(139, 92, 246, 0.065)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      // Very slow warped counter-rotating accretion arcs
      for (let r = 0; r < 3; r++) {
        const tilt = r * 0.9 - 0.5 + Math.sin(t * 0.12 + r) * 0.1;
        const rx = baseR * (1.25 + r * 0.32) + Math.sin(t * 0.25 + r) * 1.6;
        const ry = rx * (0.42 + r * 0.08);
        const startA = t * (0.14 - r * 0.08) + r * 2.1;

        ctx.save();
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, startA, startA + Math.PI * 1.35);
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(56, 189, 248, 0.26)' : 'rgba(167, 139, 250, 0.22)';
        ctx.lineWidth = r === 0 ? 1.5 : 1;
        ctx.stroke();
        ctx.restore();
      }

      // Slowly spiraling energy motes drawn inward
      for (let i = 0; i < vortexMotes.length; i++) {
        const m = vortexMotes[i];
        if (!prefersReducedMotion) {
          m.angle += m.speed * (1 + (62 - m.dist) * 0.015);
          m.dist -= 0.04;
          if (m.dist < 8) m.dist = 44 + Math.random() * 18;
        }
        const mx = Math.cos(m.angle) * m.dist;
        const my = Math.sin(m.angle) * m.dist * 0.68;
        const moteAlpha = Math.min(0.75, (m.dist - 8) / 30) * 0.6;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.globalAlpha = Math.max(0, moteAlpha);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Event horizon void core
      const coreGrad = ctx.createRadialGradient(0, 0, baseR * 0.1, 0, 0, baseR * 0.72);
      coreGrad.addColorStop(0, '#000000');
      coreGrad.addColorStop(0.78, 'rgba(2, 4, 10, 0.96)');
      coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = coreGrad;
      ctx.fill();

      ctx.restore();
    }

    let spaceRafId = null;

    function tick(now) {
      ctx.clearRect(0, 0, w, h);
      if (isLightTheme()) {
        spaceRafId = null;
        pulses.length = 0;
        meteors.length = 0;
        return;
      }

      const t = now * 0.001;
      const currentScrollY = window.scrollY;
      const scrollDelta = Math.abs(currentScrollY - lastScrollY);
      lastScrollY = currentScrollY;
      scrollWarp += (Math.min(2.2, scrollDelta * 0.06) - scrollWarp) * 0.08;

      camX += (targetCamX - camX) * 0.012;
      camY += (targetCamY - camY) * 0.012;

      // 1. Slow drifting radial nebula clouds
      drawCosmicAuroras(t);

      // 2. Dimensional anomalies in outer margin (never overlaps center text)
      const isMobile = w < 780;
      const riftX = (isMobile ? w * 0.86 : w * 0.86) - camX * 0.35;
      const riftY = (isMobile ? h * 0.16 : h * 0.25) - (currentScrollY * 0.02) % (h * 0.35) - camY * 0.3;
      drawGravitationalAnomaly(t, riftX, riftY, isMobile ? 22 : 34);

      if (!isMobile) {
        const secondaryX = w * 0.11 - camX * 0.25;
        const secondaryY = h * 0.78 - camY * 0.25;
        drawGravitationalAnomaly(-t * 0.7, secondaryX, secondaryY, 18);
      }

      // 3. Slow 3D Space-flight star drift + cursor lens
      const visibleWingStars = [];
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReducedMotion) {
          s.z -= s.speed * (1 + scrollWarp * 1.1);
          s.phase += s.twinkle;
          if (s.z <= 0.06) {
            Object.assign(s, makeDeepStar(false));
          }
        }

        const scale = 0.55 / Math.max(0.06, s.z);
        let px = w * 0.5 + s.nx * w * 0.48 * scale - camX * (1 - s.z);
        let py = h * 0.5 + s.ny * h * 0.48 * scale - camY * (1 - s.z);

        if (px < -40 || px > w + 40 || py < -40 || py > h + 40) {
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
        const alpha = depthFade * twinkle * centerFade * 0.8;

        s.sx = px;
        s.sy = py;
        s.alpha = alpha;

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(px, py, s.size * (1.25 - s.z * 0.65), 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();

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

      // 5. Slow rare spacetime energy wave pulses
      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        if (now - lastPulse > 9800 && pulses.length < 2) {
          lastPulse = now;
          const onRight = Math.random() > 0.45;
          pulses.push({
            x: onRight ? w * (0.78 + Math.random() * 0.14) : w * (0.08 + Math.random() * 0.14),
            y: h * (0.2 + Math.random() * 0.6),
            r: 4,
            maxR: 150 + Math.random() * 60,
            alpha: 0.22,
            color: onRight ? '56, 189, 248' : '167, 139, 250'
          });
        }
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          const progress = p.r / p.maxR;
          const curAlpha = p.alpha * (1 - progress);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${p.color}, ${curAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.1 * (1 - progress * 0.5);
          ctx.stroke();

          p.r += 0.45;
          if (p.r >= p.maxR) pulses.splice(i, 1);
        }
      }

      // 6. Slow occasional ion comets
      if (!prefersReducedMotion) {
        if (now - lastMeteor > 8500 && meteors.length < 1) {
          lastMeteor = now;
          const fromLeft = Math.random() > 0.35;
          meteors.push({
            x: fromLeft ? Math.random() * w * 0.65 : w * (0.35 + Math.random() * 0.55),
            y: Math.random() * h * 0.38,
            vx: fromLeft ? 2.1 + Math.random() * 1.1 : -(2.1 + Math.random() * 1.1),
            vy: 0.8 + Math.random() * 0.45,
            life: 1,
            hue: Math.random() > 0.5 ? '56, 189, 248' : '167, 139, 250'
          });
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          ctx.save();
          const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 18, m.y - m.vy * 18);
          grad.addColorStop(0, `rgba(255, 255, 255, ${m.life * 0.82})`);
          grad.addColorStop(0.35, `rgba(${m.hue}, ${m.life * 0.45})`);
          grad.addColorStop(1, `rgba(${m.hue}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 18, m.y - m.vy * 18);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.6 * m.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${m.life})`;
          ctx.fill();
          ctx.restore();

          m.x += m.vx;
          m.y += m.vy;
          m.life -= 0.0075;
          if (m.life <= 0) meteors.splice(i, 1);
        }
      }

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

  // ─── 5. PARTICLE CANVASES ──────────────────────────────────────────────────

  function initParticleCanvas(canvasId, { count, colors, maxAlpha, interactive }) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let isVisible = false;
    let rafId = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width || window.innerWidth;
      height = rect.height || 500;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles = Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2 + Math.random() * 0.4,
      radiusFactor: 0.18 + Math.random() * 0.58,
      speed: (0.00014 + Math.random() * 0.00028) * (i % 2 === 0 ? 1 : -0.6),
      length: 4 + Math.random() * 7,
      thickness: 1.4 + Math.random() * 1.4,
      color: colors[i % colors.length],
      alpha: 0.25 + Math.random() * maxAlpha
    }));

    if (interactive) {
      window.addEventListener(
        'mousemove',
        (e) => {
          pointerX = e.clientX / window.innerWidth;
          pointerY = e.clientY / window.innerHeight;
        },
        { passive: true }
      );
    }

    function drawFrame() {
      if (!isVisible && !prefersReducedMotion) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width * (0.5 + (pointerX - 0.5) * 0.05);
      const cy = height * (0.5 + (pointerY - 0.5) * 0.05);
      const baseRadius = Math.max(width, height) * 0.55;

      ctx.lineCap = 'round';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) p.angle += p.speed;
        const r = p.radiusFactor * baseRadius;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r * 0.68;
        const dx = Math.cos(p.angle + Math.PI / 2) * (p.length * 0.5);
        const dy = Math.sin(p.angle + Math.PI / 2) * (p.length * 0.5);

        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.thickness;
        ctx.beginPath();
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion && isVisible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !rafId && !prefersReducedMotion) {
          rafId = requestAnimationFrame(drawFrame);
        }
      },
      { threshold: 0 }
    );
    visObs.observe(canvas);

    if (prefersReducedMotion) {
      drawFrame();
    }
  }

  initParticleCanvas('showcaseCanvas', {
    count: 42,
    colors: ['#fbbf24', '#60a5fa', '#818cf8'],
    maxAlpha: 0.28,
    interactive: false
  });

  initParticleCanvas('prefooterCanvas', {
    count: 48,
    colors: ['#fbbf24', '#60a5fa', '#38bdf8'],
    maxAlpha: 0.3,
    interactive: true
  });

  // ─── 6. INTERACTIVE COLOR TOOL RIBBON (TOUCH + HOVER + WAVE) ───────────────
  const ribbonCircles = Array.from(document.querySelectorAll('.ribbon-circle'));
  ribbonCircles.forEach((circle) => {
    circle.addEventListener('pointerdown', () => {
      ribbonCircles.forEach((c) => {
        if (c !== circle) c.classList.remove('is-touched');
      });
      circle.classList.toggle('is-touched');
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

    let current = 'home';
    for (let i = 0; i < cachedOffsets.length; i++) {
      if (scrollTop >= cachedOffsets[i].top) {
        current = cachedOffsets[i].id || current;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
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
    hamburger.addEventListener('click', () => {
      const open = navLinksEl.classList.toggle('open');
      hamburger.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });

    navLinksEl.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinksEl.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      });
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

  let roleTypeTimer = null;

  function runRoleType() {
    if (!typedText) return;
    if (isLightTheme() || prefersReducedMotion) {
      typedText.textContent = roles[0];
      syncRoleChips(0);
      roleTypeTimer = null;
      return;
    }

    const word = roles[roleIdx];
    let wait = 220;

    if (!deleting) {
      typedText.textContent = word.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === word.length) {
        deleting = true;
        wait = 3200;
      }
    } else {
      typedText.textContent = word.slice(0, charIdx - 1);
      charIdx--;
      wait = 115;
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        syncRoleChips(roleIdx);
        wait = 650;
      }
    }
    roleTypeTimer = setTimeout(runRoleType, wait);
  }
  runRoleType();
  window.addEventListener('ag-theme-change', () => {
    if (roleTypeTimer) {
      clearTimeout(roleTypeTimer);
      roleTypeTimer = null;
    }
    if (isLightTheme()) {
      if (typedText) typedText.textContent = roles[0];
      syncRoleChips(0);
    } else {
      runRoleType();
    }
  });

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
            if (isLightTheme()) {
              span.textContent = fullText;
              stmtObserver.unobserve(statementEl);
              return;
            }
            span.textContent = '';
            let idx = 0;
            const interval = setInterval(() => {
              if (isLightTheme()) {
                span.textContent = fullText;
                clearInterval(interval);
                return;
              }
              idx++;
              span.textContent = fullText.slice(0, idx);
              if (idx >= fullText.length) clearInterval(interval);
            }, 95);
            stmtObserver.unobserve(statementEl);
          }
        });
      },
      { threshold: 0.4 }
    );
    stmtObserver.observe(statementEl);
  }

  // Slow scroll-triggered live typing on all section headings (Dark mode only)
  (function initScrollHeadingTypewriter() {
    const headings = Array.from(document.querySelectorAll('[data-type-on-scroll]'));
    if (!headings.length || prefersReducedMotion) return;

    headings.forEach((heading) => {
      const fullText = heading.getAttribute('data-type-on-scroll') || heading.textContent.trim();
      heading.setAttribute('aria-label', fullText);
      let isTyped = false;

      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !isTyped) {
              isTyped = true;
              if (isLightTheme()) {
                heading.textContent = fullText;
                obs.unobserve(heading);
                return;
              }
              heading.textContent = '';
              const textSpan = document.createElement('span');
              const cursorSpan = document.createElement('span');
              cursorSpan.className = 'type-cursor';
              cursorSpan.setAttribute('aria-hidden', 'true');
              heading.appendChild(textSpan);
              heading.appendChild(cursorSpan);

              let i = 0;
              const timer = setInterval(() => {
                if (isLightTheme()) {
                  heading.textContent = fullText;
                  clearInterval(timer);
                  return;
                }
                i++;
                textSpan.textContent = fullText.slice(0, i);
                if (i >= fullText.length) {
                  clearInterval(timer);
                  setTimeout(() => {
                    cursorSpan.style.opacity = '0';
                    cursorSpan.style.display = 'none';
                  }, 450);
                }
              }, 95);
              obs.unobserve(heading);
            }
          });
        },
        { threshold: 0.3 }
      );
      obs.observe(heading);
    });
  })();

  // Silky-smooth GPU-composited Depth Zoom-In & Recede-Back transitions (zoom-level safe)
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

  // ─── 14. LIGHTBOX MODAL ────────────────────────────────────────────────────
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxTag = document.getElementById('lightboxTag');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxLinks = document.getElementById('lightboxLinks');
  let lastFocused = null;

  function openLightbox({ tag, title, src, alt, desc, links = [] }, triggerEl) {
    if (!lightboxModal) return;
    lastFocused = triggerEl || document.activeElement;
    lightboxTag.textContent = tag || 'Preview';
    lightboxTitle.textContent = title || '';
    lightboxImg.src = src || '';
    lightboxImg.alt = alt || title || '';
    lightboxDesc.textContent = desc || '';
    lightboxDesc.style.display = desc ? 'block' : 'none';

    lightboxLinks.innerHTML = '';
    links.forEach(({ label, href, ghost }) => {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.className = ghost ? 'btn-secondary-glass' : 'btn-primary-pill';
      a.textContent = label;
      lightboxLinks.appendChild(a);
    });
    lightboxLinks.style.display = links.length ? 'flex' : 'none';

    lightboxModal.hidden = false;
    lightboxModal.setAttribute('aria-hidden', 'false');
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    lightboxModal.setAttribute('aria-hidden', 'true');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  projectCards.forEach((card) => {
    const img = card.querySelector('.project-thumb img');
    const tag = card.querySelector('.project-tag')?.textContent?.trim() || 'Project';
    const title = card.querySelector('h3')?.textContent?.trim() || '';
    const desc = card.querySelector('.project-body p')?.textContent?.trim() || '';
    const externalLinks = Array.from(card.querySelectorAll('.project-links a')).map((a) => ({
      label: a.textContent?.trim() || 'Open',
      href: a.getAttribute('href') || '#',
      ghost: a.classList.contains('text-action-muted')
    }));

    card.querySelectorAll('.project-thumb, .preview-zoom-btn, .project-showcase-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        openLightbox(
          {
            tag,
            title,
            src: img?.getAttribute('src') || '',
            alt: img?.getAttribute('alt') || title,
            desc,
            links: externalLinks
          },
          trigger
        );
      });
    });
  });

  // ─── 15. SCOPED CAROUSELS (CERTIFICATIONS & GALLERY) ───────────────────────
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

    slides.forEach((slide, idx) => {
      const img = slide.querySelector('img');
      const caption = slide.querySelector('.slide-caption')?.textContent?.trim() || `${label} ${idx + 1}`;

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
    }

    prevBtn?.addEventListener('click', () => goTo(current - 1));
    nextBtn?.addEventListener('click', () => goTo(current + 1));

    const stage = container.closest('.carousel-stage');
    stage?.addEventListener('mouseenter', () => clearInterval(timer));
    stage?.addEventListener('mouseleave', resetTimer);

    expandBtn?.addEventListener('click', () => {
      const slide = slides[current];
      const img = slide.querySelector('img');
      const caption = slide.querySelector('.slide-caption')?.textContent?.trim() || label;
      openLightbox(
        {
          tag: label,
          title: caption,
          src: img?.getAttribute('src') || '',
          alt: img?.getAttribute('alt') || caption
        },
        expandBtn
      );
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

  // ─── 16. LIGHT ANTIGRAVITY PHYSICS ON FOOTER LETTERS "B" AND "K" ───────────
  (function initBKGravity() {
    const wordmark = document.getElementById('gravityWordmark');
    if (!wordmark || prefersReducedMotion) return;

    const gravityKeys = Array.from(wordmark.querySelectorAll('.gw-gravity-key'));
    if (!gravityKeys.length) return;

    const bodies = gravityKeys.map((el, idx) => ({
      el,
      y: 0,
      x: 0,
      vy: 0,
      vx: 0,
      rot: 0,
      vrot: 0,
      phase: idx * Math.PI * 0.85,
      active: false
    }));

    let rafId = null;

    function tickPhysics(now) {
      if (isLightTheme()) {
        bodies.forEach((b) => {
          b.active = false;
          b.x = 0;
          b.y = 0;
          b.rot = 0;
          b.el.style.transform = '';
        });
        rafId = null;
        return;
      }

      const t = now * 0.00055;
      let needsSpring = false;

      bodies.forEach((b) => {
        if (b.active) {
          b.vy += 0.25; // very gentle gravity pull
          b.y += b.vy;
          b.x += b.vx;
          b.rot += b.vrot;

          b.vx *= 0.92;
          b.x *= 0.9;
          b.vrot *= 0.9;
          b.rot *= 0.92;

          if (b.y >= 0) {
            b.y = 0;
            if (Math.abs(b.vy) > 1.2) {
              b.vy = -b.vy * 0.52;
            } else {
              b.vy = 0;
              if (Math.abs(b.x) < 0.3 && Math.abs(b.rot) < 0.3) {
                b.x = 0;
                b.rot = 0;
                b.active = false;
              }
            }
          }
          needsSpring = true;
        }

        // Very slow weightless antigravity float on resting B & K
        const floatY = b.active ? 0 : Math.sin(t + b.phase) * 3.5;
        const floatRot = b.active ? 0 : Math.cos(t * 0.8 + b.phase) * 1.1;
        const finalY = b.y + floatY;
        const finalRot = b.rot + floatRot;

        b.el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${finalY.toFixed(2)}px, 0) rotate(${finalRot.toFixed(2)}deg)`;
      });

      rafId = requestAnimationFrame(tickPhysics);
      if (!needsSpring && !wordmark.dataset.visible) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function startLoop() {
      if (isLightTheme()) {
        bodies.forEach((b) => {
          b.el.style.transform = '';
        });
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(tickPhysics);
    }

    function launchBody(b, power = 8) {
      if (isLightTheme()) return;
      b.active = true;
      b.vy = -power;
      b.vx = (Math.random() - 0.5) * 4;
      b.vrot = (Math.random() - 0.5) * 5;
      startLoop();
    }

    window.addEventListener('ag-theme-change', startLoop);

    bodies.forEach((b) => {
      b.el.addEventListener('pointerenter', () => launchBody(b, 7));
      b.el.addEventListener('pointerdown', () => launchBody(b, 9.5));
      b.el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          launchBody(b, 12);
        }
      });
    });

    let droppedOnce = false;
    const footerObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            wordmark.dataset.visible = '1';
            if (!droppedOnce) {
              droppedOnce = true;
              bodies.forEach((b, idx) => {
                b.active = true;
                b.y = -68 - idx * 24;
                b.vy = 1.5;
                b.rot = idx === 0 ? -8 : 8;
              });
            }
            startLoop();
          } else {
            delete wordmark.dataset.visible;
          }
        });
      },
      { threshold: 0.15 }
    );
    footerObs.observe(wordmark);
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
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyEmailBtn.textContent = 'Copy';
    }, 2000);
  });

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

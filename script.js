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
  });

  // ─── 3. DISMISSIBLE ANNOUNCEMENT BAR ───────────────────────────────────────
  const announcementBar = document.getElementById('announcementBar');
  const announcementClose = document.getElementById('announcementClose');
  announcementClose?.addEventListener('click', () => {
    announcementBar?.classList.add('hidden');
  });

  // ─── 4. PERSISTENT FULL-PAGE SOLAR SPACE STARFIELD, PLANETS & SHOOTING STARS
  (function initSolarSpaceField() {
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
    let lastScrollY = window.scrollY;
    let warpSpeed = 0;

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
        targetCamX = (e.clientX / window.innerWidth - 0.5) * 18;
        targetCamY = (e.clientY / window.innerHeight - 0.5) * 14;
      },
      { passive: true }
    );

    const starPalette = ['#ffffff', '#dbeafe', '#fef3c7', '#bfdbfe', '#fde68a'];
    const stars = Array.from({ length: 110 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      depth: 0.2 + Math.random() * 0.85,
      size: 0.6 + (i % 4) * 0.4,
      twinkleSpeed: 0.005 + Math.random() * 0.007,
      phase: Math.random() * Math.PI * 2,
      color: starPalette[i % starPalette.length]
    }));

    const meteors = [];
    let lastMeteor = 0;

    // Very slow, serene roaming orbital satellites
    const satellites = [
      { x: 0.14, y: 0.24, vx: 0.11, vy: 0.032, angle: 0.28, scale: 0.95, phase: 0.2 },
      { x: 0.78, y: 0.52, vx: -0.09, vy: 0.036, angle: -0.22, scale: 0.82, phase: 1.8 },
      { x: 0.44, y: 0.8, vx: 0.08, vy: -0.028, angle: -0.3, scale: 0.72, phase: 3.4 }
    ];

    function drawSatellite(sat, now, isLight) {
      const px = sat.x * w;
      const py = sat.y * h;
      const s = sat.scale;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(sat.angle);

      ctx.strokeStyle = isLight ? 'rgba(37, 99, 235, 0.25)' : 'rgba(96, 165, 250, 0.28)';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-48 * s, 0);
      ctx.stroke();

      ctx.fillStyle = isLight ? '#1d4ed8' : '#38bdf8';
      ctx.strokeStyle = isLight ? '#93c5fd' : '#bae6fd';
      ctx.lineWidth = 0.8 * s;

      ctx.fillRect(-4 * s, -17 * s, 8 * s, 11 * s);
      ctx.strokeRect(-4 * s, -17 * s, 8 * s, 11 * s);
      ctx.fillRect(-4 * s, 6 * s, 8 * s, 11 * s);
      ctx.strokeRect(-4 * s, 6 * s, 8 * s, 11 * s);

      ctx.fillStyle = isLight ? '#475569' : '#e2e8f0';
      ctx.fillRect(-5 * s, -5 * s, 10 * s, 10 * s);

      ctx.beginPath();
      ctx.arc(6.5 * s, 0, 3 * s, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.3 * s;
      ctx.stroke();

      const blink = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(now * 0.0025 + sat.phase));
      ctx.beginPath();
      ctx.arc(0, 0, 2.2 * s, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(251, 191, 36, ${blink.toFixed(2)})`;
      ctx.fill();

      ctx.restore();
    }

    function drawPlanet(x, y, radius, litColor, shadowColor, hasRing, moonAngle) {
      // Soft outer halo without slow shadowBlur
      const halo = ctx.createRadialGradient(x, y, radius * 0.6, x, y, radius * 2.1);
      halo.addColorStop(0, litColor + '33');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      const grad = ctx.createRadialGradient(
        x - radius * 0.35,
        y - radius * 0.42,
        radius * 0.1,
        x + radius * 0.15,
        y + radius * 0.2,
        radius * 1.15
      );
      grad.addColorStop(0, litColor);
      grad.addColorStop(0.65, shadowColor);
      grad.addColorStop(1, '#020308');

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      if (hasRing) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.34);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 2.2, radius * 0.58, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.34)';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.78, radius * 0.44, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.2)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }

      if (typeof moonAngle === 'number') {
        const mx = x + Math.cos(moonAngle) * (radius * 2.3);
        const my = y + Math.sin(moonAngle) * (radius * 0.95);
        ctx.beginPath();
        ctx.arc(mx, my, Math.max(2.4, radius * 0.22), 0, Math.PI * 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
      }
    }

    let bgMoonAngle = 0.7;

    function tick(now) {
      ctx.clearRect(0, 0, w, h);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const currentScrollY = window.scrollY;
      const scrollDelta = Math.abs(currentScrollY - lastScrollY);
      lastScrollY = currentScrollY;
      warpSpeed += (Math.min(12, scrollDelta * 0.3) - warpSpeed) * 0.1;

      const scrollRatio = currentScrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      camX += (targetCamX - camX) * 0.03;
      camY += (targetCamY - camY) * 0.03;

      if (!prefersReducedMotion) {
        bgMoonAngle += 0.0022;
      }

      // 1. Twinkling parallax starfield + gentle radial warp on scroll
      const cx = w * 0.5;
      const cy = h * 0.5;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReducedMotion) s.phase += s.twinkleSpeed;
        const alpha = (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase))) * (isLight ? 0.3 : 0.92);
        const px = ((s.x * w - camX * s.depth) % w + w) % w;
        const py = ((s.y * h - currentScrollY * 0.05 * s.depth - camY * s.depth) % h + h) % h;

        ctx.globalAlpha = alpha;
        if (!prefersReducedMotion && warpSpeed > 1.3) {
          const dx = px - cx;
          const dy = py - cy;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const streak = warpSpeed * s.depth * 1.15;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + (dx / dist) * streak, py + (dy / dist) * streak);
          ctx.strokeStyle = isLight ? '#3b82f6' : s.color;
          ctx.lineWidth = s.size * 1.1;
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, s.size, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? '#3b82f6' : s.color;
          ctx.fill();
        }
      }

      ctx.globalAlpha = isLight ? 0.34 : 0.78;

      // 2. Sun-lit floating planets (Saturn, Earth + Moon, Mars)
      const saturnX = w * 0.86 - camX * 0.5;
      const saturnY = h * 0.24 - scrollRatio * 65 - camY * 0.45;
      drawPlanet(saturnX, saturnY, 20, '#fde68a', '#b45309', true);

      const earthX = w * 0.12 - camX * 0.4;
      const earthY = h * 0.66 - scrollRatio * 90 - camY * 0.35;
      drawPlanet(earthX, earthY, 14, '#7dd3fc', '#1e40af', false, bgMoonAngle);

      const marsX = w * 0.82 - camX * 0.28;
      const marsY = h * 0.84 - scrollRatio * 50 - camY * 0.25;
      drawPlanet(marsX, marsY, 9, '#fda4af', '#9f1239', false);

      // 3. Slow roaming satellites gliding across solar space
      satellites.forEach((sat) => {
        if (!prefersReducedMotion) {
          sat.x += sat.vx / Math.max(800, w);
          sat.y += sat.vy / Math.max(600, h);
          if (sat.x > 1.08) sat.x = -0.08;
          if (sat.x < -0.08) sat.x = 1.08;
          if (sat.y > 1.08) sat.y = -0.08;
          if (sat.y < -0.08) sat.y = 1.08;
        }
        drawSatellite(sat, now, isLight);
      });

      // 4. Rare graceful shooting star
      if (!prefersReducedMotion && !isLight) {
        if (now - lastMeteor > 7500 && meteors.length < 1) {
          lastMeteor = now;
          meteors.push({
            x: Math.random() * w * 0.75,
            y: Math.random() * h * 0.4,
            vx: 5.2 + Math.random() * 2.5,
            vy: 2.2 + Math.random() * 1.4,
            life: 1
          });
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          ctx.save();
          const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
          grad.addColorStop(0, `rgba(255, 255, 255, ${m.life * 0.8})`);
          grad.addColorStop(1, 'rgba(96, 165, 250, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14);
          ctx.stroke();
          ctx.restore();

          m.x += m.vx;
          m.y += m.vy;
          m.life -= 0.02;
          if (m.life <= 0) meteors.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) requestAnimationFrame(tick);
    }

    if (prefersReducedMotion) {
      requestAnimationFrame(tick);
    } else {
      spaceStartCallbacks.push(() => requestAnimationFrame(tick));
    }
  })();

  // ─── 5. SLOW SOLAR SYSTEM ORBITS, ASTEROID BELT & PARTICLE CANVASES ────────
  (function initHeroSolarOrbits() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let isHeroVisible = true;
    let heroRaf = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width || window.innerWidth;
      height = rect.height || 560;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'mousemove',
      (e) => {
        pointerX = e.clientX / window.innerWidth;
        pointerY = e.clientY / window.innerHeight;
      },
      { passive: true }
    );

    // Majestic slow orbital speeds
    const orbits = [
      { rx: 0.18, ry: 0.11, tilt: -0.18, speed: 0.00014, angle: 0.5, planetR: 4.5, color: '#fbbf24', hasRing: false, hasMoon: false },
      { rx: 0.27, ry: 0.17, tilt: 0.1, speed: 0.000095, angle: 2.2, planetR: 6.5, color: '#38bdf8', hasRing: false, hasMoon: true },
      { rx: 0.37, ry: 0.23, tilt: -0.08, speed: 0.000062, angle: 4.1, planetR: 8.5, color: '#f59e0b', hasRing: true, hasMoon: false },
      { rx: 0.47, ry: 0.3, tilt: 0.06, speed: 0.00004, angle: 1.1, planetR: 6, color: '#c084fc', hasRing: false, hasMoon: false }
    ];

    // Subtle slow asteroid belt particles between Earth & Saturn orbits
    const asteroids = Array.from({ length: 48 }, (_, i) => ({
      angle: (i / 48) * Math.PI * 2 + Math.random() * 0.2,
      offset: (Math.random() - 0.5) * 0.025,
      speed: 0.00008 + Math.random() * 0.00007,
      size: 0.8 + Math.random() * 1.1
    }));

    const dust = Array.from({ length: 65 }, (_, i) => ({
      angle: (i / 65) * Math.PI * 2 + Math.random() * 0.4,
      radiusFactor: 0.16 + Math.random() * 0.52,
      speed: (0.00009 + Math.random() * 0.00018) * (i % 2 === 0 ? 1 : -0.5),
      length: 3 + Math.random() * 5,
      color: ['#fbbf24', '#60a5fa', '#f8fafc', '#a78bfa', '#38bdf8'][i % 5],
      alpha: 0.22 + Math.random() * 0.38
    }));

    let heroMoonAngle = 0;

    function drawFrame() {
      if (!isHeroVisible && !prefersReducedMotion) {
        heroRaf = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const cx = width * (0.5 + (pointerX - 0.5) * 0.03);
      const cy = height * (0.52 + (pointerY - 0.5) * 0.03);
      const scale = Math.max(width, height);

      if (!prefersReducedMotion) heroMoonAngle += 0.0035;

      // Asteroid belt band
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.03);
      ctx.fillStyle = isLight ? 'rgba(30, 41, 59, 0.24)' : 'rgba(203, 213, 225, 0.38)';
      for (let i = 0; i < asteroids.length; i++) {
        const a = asteroids[i];
        if (!prefersReducedMotion) a.angle += a.speed;
        const rx = (0.32 + a.offset) * scale;
        const ry = (0.2 + a.offset * 0.65) * scale;
        const ax = Math.cos(a.angle) * rx;
        const ay = Math.sin(a.angle) * ry;
        ctx.beginPath();
        ctx.arc(ax, ay, a.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Slow planetary orbit rings & planets (fast gradient glow instead of shadowBlur)
      orbits.forEach((o) => {
        if (!prefersReducedMotion) o.angle += o.speed * 16;
        const rx = o.rx * scale;
        const ry = o.ry * scale;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(o.tilt);

        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isLight ? 'rgba(37, 99, 235, 0.13)' : 'rgba(148, 175, 224, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        const px = Math.cos(o.angle) * rx;
        const py = Math.sin(o.angle) * ry;

        ctx.beginPath();
        ctx.arc(px, py, o.planetR * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = o.color + '28';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, o.planetR, 0, Math.PI * 2);
        ctx.fillStyle = o.color;
        ctx.fill();

        if (o.hasRing) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-0.32);
          ctx.beginPath();
          ctx.ellipse(0, 0, o.planetR * 2.1, o.planetR * 0.58, 0, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
        }

        if (o.hasMoon) {
          const mx = px + Math.cos(heroMoonAngle) * (o.planetR * 2.4);
          const my = py + Math.sin(heroMoonAngle) * (o.planetR * 1.4);
          ctx.beginPath();
          ctx.arc(mx, my, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#e2e8f0';
          ctx.fill();
        }

        ctx.restore();
      });

      // Slow solar stardust dashes without per-particle save/restore
      const baseR = scale * 0.52;
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        if (!prefersReducedMotion) d.angle += d.speed;
        const r = d.radiusFactor * baseR;
        const x = cx + Math.cos(d.angle) * r;
        const y = cy + Math.sin(d.angle) * r * 0.65;
        const dx = Math.cos(d.angle + Math.PI / 2) * (d.length * 0.5);
        const dy = Math.sin(d.angle + Math.PI / 2) * (d.length * 0.5);

        ctx.globalAlpha = isLight ? d.alpha * 0.5 : d.alpha;
        ctx.strokeStyle = d.color;
        ctx.beginPath();
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion && isHeroVisible) {
        heroRaf = requestAnimationFrame(drawFrame);
      }
    }

    const heroVisObs = new IntersectionObserver(
      (entries) => {
        isHeroVisible = Boolean(entries[0]?.isIntersecting);
        if (isHeroVisible && spaceStarted && !heroRaf && !prefersReducedMotion) {
          heroRaf = requestAnimationFrame(drawFrame);
        }
      },
      { threshold: 0 }
    );
    heroVisObs.observe(canvas);

    if (prefersReducedMotion) {
      requestAnimationFrame(drawFrame);
    } else {
      spaceStartCallbacks.push(() => {
        if (isHeroVisible && !heroRaf) heroRaf = requestAnimationFrame(drawFrame);
      });
    }
  })();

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
    count: 85,
    colors: ['#fbbf24', '#60a5fa', '#818cf8', '#38bdf8'],
    maxAlpha: 0.42,
    interactive: false
  });

  initParticleCanvas('prefooterCanvas', {
    count: 110,
    colors: ['#fbbf24', '#60a5fa', '#38bdf8', '#a78bfa'],
    maxAlpha: 0.48,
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

  function runRoleType() {
    if (!typedText) return;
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
            }, 62);
            stmtObserver.unobserve(statementEl);
          }
        });
      },
      { threshold: 0.4 }
    );
    stmtObserver.observe(statementEl);
  }

  // Slow scroll-triggered live typing on all section headings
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
              heading.textContent = '';
              const textSpan = document.createElement('span');
              const cursorSpan = document.createElement('span');
              cursorSpan.className = 'type-cursor';
              cursorSpan.setAttribute('aria-hidden', 'true');
              heading.appendChild(textSpan);
              heading.appendChild(cursorSpan);

              let i = 0;
              const timer = setInterval(() => {
                i++;
                textSpan.textContent = fullText.slice(0, i);
                if (i >= fullText.length) {
                  clearInterval(timer);
                  setTimeout(() => {
                    cursorSpan.style.opacity = '0.65';
                  }, 600);
                }
              }, 68);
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

    card.querySelectorAll('.preview-zoom-btn, .project-showcase-trigger').forEach((trigger) => {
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
      const t = now * 0.002;
      let needsSpring = false;

      bodies.forEach((b) => {
        if (b.active) {
          b.vy += 0.42; // light gravity pull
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

        // Subtle continuous weightless antigravity float on resting B & K
        const floatY = b.active ? 0 : Math.sin(t + b.phase) * 5;
        const floatRot = b.active ? 0 : Math.cos(t * 0.8 + b.phase) * 1.6;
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
      if (!rafId) rafId = requestAnimationFrame(tickPhysics);
    }

    function launchBody(b, power = 11) {
      b.active = true;
      b.vy = -power;
      b.vx = (Math.random() - 0.5) * 6;
      b.vrot = (Math.random() - 0.5) * 8;
      startLoop();
    }

    bodies.forEach((b) => {
      b.el.addEventListener('pointerenter', () => launchBody(b, 9.5));
      b.el.addEventListener('pointerdown', () => launchBody(b, 13.5));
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

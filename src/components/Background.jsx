import { useEffect, useRef } from 'react';

const COBALT = '41, 121, 255';
const CYAN = '56, 189, 248';
const ICE = '96, 165, 250';
const LINK_DIST = 125;
const CURSOR_LINK_DIST = 190;
const GLYPHS = ['</>', '{ }', '=>', '( )', '[ ]', ';', '#', '$', '01', '&&', '//', 'fn', 'py', 'js', '<div>', '++', '!=', '::'];
const REPEL_DIST = 150;
const ALPHA_BUCKETS = 6;

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A soft glow dot drawn once to an offscreen canvas. Stamping it with
// drawImage replaces the per-particle ctx.shadowBlur, which is very slow.
function makeSprite(rgb, size = 32) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.22, `rgba(${rgb}, 0.95)`);
  grad.addColorStop(0.4, `rgba(${rgb}, 0.25)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

// Code glyphs are rasterised once each (per colour) and then stamped with
// drawImage, instead of laying out text with fillText on every frame.
function makeGlyphSprite(text, rgb) {
  const fontPx = 40;
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = `600 ${fontPx}px "JetBrains Mono", monospace`;
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 8;
  c.height = fontPx + 12;
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = `rgb(${rgb})`;
  g.fillText(text, c.width / 2, c.height / 2);
  return { canvas: c, scale: 1 / fontPx };
}

/**
 * Fixed decorative layers behind the page: gradient base, aurora orbs,
 * constellation particles, mouse spotlight, scan beam and vignette.
 * `active` is false while the intro covers the screen, so nothing animates
 * underneath it.
 */
export default function Background({ active }) {
  const canvasRef = useRef(null);
  const spotRef = useRef(null);
  const orbsRef = useRef(null);
  const mouse = useRef({ x: -9999, y: -9999 });

  // Mouse spotlight: only runs its frame loop while it is catching up to the
  // pointer, then sleeps. Skipped entirely on touch screens.
  useEffect(() => {
    const spot = spotRef.current;
    if (!active || !spot) return;
    if (!window.matchMedia('(pointer: fine)').matches) {
      spot.style.display = 'none';
      return;
    }
    const reduced = prefersReducedMotion();
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let frame = 0;
    const place = () => {
      spot.style.transform = `translate3d(${x - 325}px, ${y - 325}px, 0)`;
    };
    const step = () => {
      x += (tx - x) * 0.075;
      y += (ty - y) * 0.075;
      place();
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      mouse.current.x = tx;
      mouse.current.y = ty;
      if (reduced) {
        x = tx;
        y = ty;
        place();
      } else if (!frame) {
        frame = requestAnimationFrame(step);
      }
    };
    const onLeave = () => {
      mouse.current.x = mouse.current.y = -9999;
    };
    place();
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [active]);

  // Gentle parallax on the aurora orbs, batched to one write per frame.
  useEffect(() => {
    const orbs = orbsRef.current;
    if (!orbs || prefersReducedMotion()) return;
    let frame = 0;
    const apply = () => {
      frame = 0;
      orbs.style.transform = `translate3d(0, ${window.scrollY * 0.12}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Constellation particles.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!active || !canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = prefersReducedMotion();
    const sprites = { cobalt: makeSprite(COBALT), cyan: makeSprite(CYAN), head: makeSprite('224, 242, 254') };
    let dpr = 1;
    let width = 0;
    let height = 0;
    let particles = [];

    const spawn = (initial) => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + 10,
      size: Math.random() * 2 + 0.8,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(Math.random() * 0.35 + 0.15),
      alpha: Math.random() * 0.45 + 0.15,
      alphaVel: (Math.random() - 0.5) * 0.006,
      angle: Math.random() * Math.PI * 2,
      // FIX: the old code read this.pulseSpeed without ever setting it, so
      // every position became NaN and no particles were ever drawn.
      pulseSpeed: Math.random() * 0.02 + 0.005,
      cobalt: Math.random() > 0.4,
    });

    let glyphSprites = null;
    const buildGlyphSprites = () => {
      glyphSprites = {};
      for (const t of GLYPHS) {
        glyphSprites[t] = [makeGlyphSprite(t, CYAN), makeGlyphSprite(t, ICE)];
      }
    };
    buildGlyphSprites();
    // Re-rasterise once the mono font has loaded so the glyphs use it.
    document.fonts?.load('600 40px "JetBrains Mono"').then(buildGlyphSprites).catch(() => {});

    const spawnGlyph = (initial) => ({
      text: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + 40,
      size: Math.random() * 10 + 11,
      vy: -(Math.random() * 0.25 + 0.12),
      sway: Math.random() * Math.PI * 2,
      rot: (Math.random() - 0.5) * 0.6,
      vrot: (Math.random() - 0.5) * 0.004,
      alpha: Math.random() * 0.12 + 0.06,
      tone: Math.random() > 0.5 ? 0 : 1,
    });
    let glyphs = [];

    // Shooting stars, and the sparks + shockwave ring from a click.
    const meteors = [];
    const sparks = [];
    const rings = [];
    const spawnMeteor = () => {
      const fromLeft = Math.random() > 0.5;
      const speed = Math.random() * 6 + 9;
      const angle = (Math.random() * 0.35 + 0.25) * (fromLeft ? 1 : -1);
      meteors.push({
        x: fromLeft ? Math.random() * width * 0.6 : width * 0.4 + Math.random() * width * 0.6,
        y: -20 - Math.random() * height * 0.2,
        vx: Math.sin(angle) * speed,
        vy: Math.cos(angle) * speed,
        len: Math.random() * 120 + 110,
        life: 1,
      });
    };
    let meteorTimer = 0;
    const meteorLoop = () => {
      if (!document.hidden) spawnMeteor();
      meteorTimer = setTimeout(meteorLoop, 2200 + Math.random() * 4200);
    };

    const onPointerDown = (e) => {
      if (document.body.classList.contains('landing-active')) return;
      rings.push({ x: e.clientX, y: e.clientY, r: 4, life: 1 });
      const count = reduced ? 0 : 22;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        const sp = Math.random() * 3.5 + 1.5;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          size: Math.random() * 2 + 1,
          cyan: Math.random() > 0.5,
        });
      }
      // Nearby particles get flung outward by the blast.
      for (const p of particles) {
        const dx = p.x - e.clientX;
        const dy = p.y - e.clientY;
        const d = Math.hypot(dx, dy);
        if (d < 220 && d > 0) {
          p.x += (dx / d) * (220 - d) * 0.25;
          p.y += (dy / d) * (220 - d) * 0.25;
        }
      }
      start();
    };

    const resize = () => {
      // Capped at 1.5x: a full-screen 2x/3x canvas costs 2–4x the fill work.
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(65, Math.max(24, Math.floor((width * height) / 25000)));
      while (particles.length < count) particles.push(spawn(true));
      particles.length = count;
      if (!reduced) {
        const glyphCount = Math.min(18, Math.floor(width / 90));
        while (glyphs.length < glyphCount) glyphs.push(spawnGlyph(true));
        glyphs.length = glyphCount;
      }
    };

    const update = (p, k) => {
      p.angle += p.pulseSpeed * k;
      p.x += (p.vx + Math.sin(p.angle) * 0.2) * k;
      p.y += p.vy * k;

      const dx = mouse.current.x - p.x;
      const dy = mouse.current.y - p.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < REPEL_DIST * REPEL_DIST && distSq > 0) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / REPEL_DIST) * 1.2 * k;
        p.x -= (dx / dist) * force;
        p.y -= (dy / dist) * force;
      }

      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;
      if (p.y < -20) Object.assign(p, spawn(false));

      p.alpha += p.alphaVel * k;
      if (p.alpha <= 0.1 || p.alpha >= 0.65) {
        p.alphaVel = -p.alphaVel;
        p.alpha = Math.min(0.65, Math.max(0.1, p.alpha));
      }
    };

    const updateGlyph = (g, k) => {
      g.sway += 0.01 * k;
      g.x += Math.sin(g.sway) * 0.25 * k;
      g.y += g.vy * k;
      g.rot += g.vrot * k;
      // Glyphs gently dodge the cursor too.
      const dx = g.x - mouse.current.x;
      const dy = g.y - mouse.current.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 120 * 120 && distSq > 0) {
        const d = Math.sqrt(distSq);
        g.x += (dx / d) * (1 - d / 120) * 1.5 * k;
        g.y += (dy / d) * (1 - d / 120) * 1.5 * k;
      }
      if (g.y < -40) Object.assign(g, spawnGlyph(false));
    };

    const drawGlyphs = () => {
      for (const g of glyphs) {
        const sprite = glyphSprites[g.text][g.tone];
        const w = sprite.canvas.width * sprite.scale * g.size;
        const h = sprite.canvas.height * sprite.scale * g.size;
        ctx.globalAlpha = g.alpha;
        ctx.setTransform(dpr * Math.cos(g.rot), dpr * Math.sin(g.rot), -dpr * Math.sin(g.rot), dpr * Math.cos(g.rot), dpr * g.x, dpr * g.y);
        ctx.drawImage(sprite.canvas, -w / 2, -h / 2, w, h);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
    };

    const drawMeteors = (k) => {
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * k;
        m.y += m.vy * k;
        m.life -= 0.008 * k;
        const sp = Math.hypot(m.vx, m.vy);
        const tx = m.x - (m.vx / sp) * m.len;
        const ty = m.y - (m.vy / sp) * m.len;
        const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
        g.addColorStop(0, `rgba(224, 242, 254, ${0.9 * m.life})`);
        g.addColorStop(0.15, `rgba(${CYAN}, ${0.6 * m.life})`);
        g.addColorStop(1, `rgba(${COBALT}, 0)`);
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.stroke();
        // Glowing head from the pre-rendered sprite (was shadowBlur: 12).
        ctx.globalAlpha = Math.max(0, m.life);
        ctx.drawImage(sprites.head, m.x - 9, m.y - 9, 18, 18);
        ctx.globalAlpha = 1;
        if (m.life <= 0 || m.y > height + 200 || m.x < -300 || m.x > width + 300) meteors.splice(i, 1);
      }
    };

    const drawBursts = (k) => {
      ctx.lineWidth = 1.5;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.r += 4.5 * k;
        r.life -= 0.025 * k;
        if (r.life <= 0) {
          rings.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${CYAN}, ${r.life * 0.7})`;
        ctx.stroke();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * k;
        s.y += s.vy * k;
        s.vx *= 0.95 ** k;
        s.vy = s.vy * 0.95 ** k + 0.04 * k;
        s.life -= 0.022 * k;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.cyan ? CYAN : COBALT}, ${s.life})`;
        ctx.fill();
      }
    };

    const buckets = Array.from({ length: ALPHA_BUCKETS }, () => []);
    const draw = (k = 1) => {
      ctx.clearRect(0, 0, width, height);
      drawGlyphs();

      // Lines are grouped into a few opacity levels and stroked once per
      // level, instead of one beginPath/stroke per pair (~2,000 per frame).
      for (const b of buckets) b.length = 0;
      const n = particles.length;
      for (let i = 0; i < n; i++) {
        const a = particles[i];
        for (let j = i + 1; j < n; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < LINK_DIST * LINK_DIST) {
            const t = 1 - Math.sqrt(distSq) / LINK_DIST;
            buckets[Math.min(ALPHA_BUCKETS - 1, Math.floor(t * ALPHA_BUCKETS))].push(a, b);
          }
        }
      }
      ctx.lineWidth = 0.65;
      buckets.forEach((pairs, level) => {
        if (!pairs.length) return;
        ctx.strokeStyle = `rgba(${COBALT}, ${(((level + 0.5) / ALPHA_BUCKETS) * 0.256).toFixed(3)})`;
        ctx.beginPath();
        for (let k = 0; k < pairs.length; k += 2) {
          ctx.moveTo(pairs[k].x, pairs[k].y);
          ctx.lineTo(pairs[k + 1].x, pairs[k + 1].y);
        }
        ctx.stroke();
      });

      // Particles near the cursor reach out and link to it (also bucketed).
      const mx = mouse.current.x;
      const my = mouse.current.y;
      for (const b of buckets) b.length = 0;
      for (const p of particles) {
        const dx = p.x - mx;
        const dy = p.y - my;
        const distSq = dx * dx + dy * dy;
        if (distSq < CURSOR_LINK_DIST * CURSOR_LINK_DIST) {
          const t = 1 - Math.sqrt(distSq) / CURSOR_LINK_DIST;
          buckets[Math.min(ALPHA_BUCKETS - 1, Math.floor(t * ALPHA_BUCKETS))].push(p);
        }
      }
      ctx.lineWidth = 0.8;
      buckets.forEach((ps, level) => {
        if (!ps.length) return;
        ctx.strokeStyle = `rgba(${CYAN}, ${(((level + 0.5) / ALPHA_BUCKETS) * 0.35).toFixed(3)})`;
        ctx.beginPath();
        for (const p of ps) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mx, my);
        }
        ctx.stroke();
      });

      for (const p of particles) {
        const r = p.size * 3.2;
        ctx.globalAlpha = p.cobalt ? p.alpha : p.alpha * 0.9;
        ctx.drawImage(p.cobalt ? sprites.cobalt : sprites.cyan, p.x - r, p.y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;

      drawMeteors(k);
      drawBursts(k);
    };

    let frame = 0;
    let last = 0;
    const loop = (now) => {
      // Movement is scaled by elapsed time so 120/144 Hz screens don't run
      // the animation at double speed (and long pauses don't make it jump).
      const k = last ? Math.min((now - last) / 16.667, 3) : 1;
      last = now;
      for (const p of particles) update(p, k);
      for (const g of glyphs) updateGlyph(g, k);
      draw(k);
      // With reduced motion the loop only runs while a click burst plays.
      frame = reduced && !sparks.length && !rings.length ? 0 : requestAnimationFrame(loop);
    };

    function start() {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(loop);
      }
    }
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : !reduced && start());
    const onResize = () => {
      resize();
      if (reduced) draw();
    };

    resize();
    if (reduced) draw();
    else {
      start();
      meteorTimer = setTimeout(meteorLoop, 1500);
    }
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      clearTimeout(meteorTimer);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active]);

  return (
    <div aria-hidden="true">
      <div className="background-base" />
      <canvas id="bg-canvas" ref={canvasRef} />
      <div className="mouse-spotlight" ref={spotRef} />
      <div className="background-light-container" ref={orbsRef}>
        <div className="background-light orb-cyan" />
        <div className="background-light orb-blue" />
        <div className="background-light orb-purple" />
        <div className="background-shadow orb-shadow-1" />
        <div className="background-shadow orb-shadow-2" />
      </div>
      <div className="background-stars" />
      <div className="background-shadow-mesh" />
      <div className="background-cyber-scan" />
      <div className="background-vignette" />
    </div>
  );
}

/* ── Interactive Background Animations (Particles, Glow Spotlight, & Scroll Parallax) ── */

// 1. Fluid Mouse Spotlight with Spring/Lerp Physics
const mouseSpotlight = document.getElementById('mouse-spotlight');
let targetMouseX = window.innerWidth / 2;
let targetMouseY = window.innerHeight / 2;
let currentSpotX = targetMouseX;
let currentSpotY = targetMouseY;

window.addEventListener('mousemove', (e) => {
  targetMouseX = e.clientX;
  targetMouseY = e.clientY;
}, { passive: true });

function animateSpotlight() {
  if (mouseSpotlight) {
    // Smooth lerp follow for fluid ambient light
    currentSpotX += (targetMouseX - currentSpotX) * 0.075;
    currentSpotY += (targetMouseY - currentSpotY) * 0.075;
    mouseSpotlight.style.transform = `translate(${currentSpotX - 325}px, ${currentSpotY - 325}px)`;
  }
  requestAnimationFrame(animateSpotlight);
}
animateSpotlight();

// 2. Interactive Constellation Canvas Particle System
const canvas = document.getElementById('bg-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  class Particle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 10;
      this.size = Math.random() * 2 + 0.8;
      // Gentle floating upwards and wandering horizontally
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = -(Math.random() * 0.35 + 0.15);
      this.alpha = Math.random() * 0.45 + 0.15;
      this.alphaVel = (Math.random() - 0.5) * 0.006;
      this.angle = Math.random() * Math.PI * 2;
      this.pulseSpeed = Math.random() * 0.02 + 0.005;
      // 60% Electric Cobalt Blue, 40% Ice Cyan
      this.isCobalt = Math.random() > 0.40;
    }

    update() {
      this.angle += this.pulseSpeed;
      this.x += this.vx + Math.sin(this.angle) * 0.2;
      this.y += this.vy;

      // Mouse interactive fluid repulsion
      const dx = targetMouseX - this.x;
      const dy = targetMouseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150 && dist > 0) {
        const force = (1 - dist / 150) * 1.2;
        this.x -= (dx / dist) * force;
        this.y -= (dy / dist) * force;
      }

      // Loop around screen boundaries
      if (this.x < -20) this.x = width + 20;
      if (this.x > width + 20) this.x = -20;
      if (this.y < -20) this.reset();

      this.alpha += this.alphaVel;
      if (this.alpha <= 0.1 || this.alpha >= 0.65) {
        this.alphaVel = -this.alphaVel;
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      if (this.isCobalt) {
        ctx.fillStyle = `rgba(41, 121, 255, ${this.alpha})`;
        ctx.shadowColor = 'rgba(41, 121, 255, 0.65)';
        ctx.shadowBlur = 6;
      } else {
        ctx.fillStyle = `rgba(56, 189, 248, ${this.alpha * 0.9})`;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
        ctx.shadowBlur = 4;
      }
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow for performance
    }
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Optimize particle count for screen size and 60fps smoothness
  const particleCount = Math.min(65, Math.max(30, Math.floor((window.innerWidth * window.innerHeight) / 25000)));
  const particles = Array.from({ length: particleCount }, () => new Particle());

  // ── Floating code glyphs drifting up like bubbles ──
  const GLYPHS = ['</>', '{ }', '=>', '( )', '[ ]', ';', '#', '$', '01', '&&', '//', 'fn', 'py', 'js', '<div>', '++', '!=', '::'];
  class Glyph {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.text = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 40;
      this.size = Math.random() * 10 + 11;
      this.vy = -(Math.random() * 0.25 + 0.12);
      this.sway = Math.random() * Math.PI * 2;
      this.rot = (Math.random() - 0.5) * 0.6;
      this.vrot = (Math.random() - 0.5) * 0.004;
      this.alpha = Math.random() * 0.12 + 0.06;
      this.cyan = Math.random() > 0.5;
    }
    update() {
      this.sway += 0.01;
      this.x += Math.sin(this.sway) * 0.25;
      this.y += this.vy;
      this.rot += this.vrot;
      // Glyphs gently dodge the cursor too
      const dx = this.x - targetMouseX, dy = this.y - targetMouseY;
      const d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) {
        this.x += (dx / d) * (1 - d / 120) * 1.5;
        this.y += (dy / d) * (1 - d / 120) * 1.5;
      }
      if (this.y < -40) this.reset();
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.font = `600 ${this.size}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = this.cyan ? `rgba(56, 189, 248, ${this.alpha})` : `rgba(96, 165, 250, ${this.alpha})`;
      ctx.fillText(this.text, 0, 0);
      ctx.restore();
    }
  }
  const glyphs = reduceMotion ? [] : Array.from({ length: Math.min(18, Math.floor(width / 90)) }, () => new Glyph());

  // ── Shooting stars / comets streaking across the sky ──
  const meteors = [];
  function spawnMeteor() {
    const fromLeft = Math.random() > 0.5;
    const speed = Math.random() * 6 + 9;
    const angle = (Math.random() * 0.35 + 0.25) * (fromLeft ? 1 : -1);
    meteors.push({
      x: fromLeft ? Math.random() * width * 0.6 : width * 0.4 + Math.random() * width * 0.6,
      y: -20 - Math.random() * height * 0.2,
      vx: Math.sin(angle) * speed,
      vy: Math.cos(angle) * speed,
      len: Math.random() * 120 + 110,
      life: 1
    });
  }
  function meteorLoop() {
    if (!document.hidden) spawnMeteor();
    setTimeout(meteorLoop, 2200 + Math.random() * 4200);
  }
  if (!reduceMotion) setTimeout(meteorLoop, 1500);

  function drawMeteors() {
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx; m.y += m.vy; m.life -= 0.008;
      const sp = Math.hypot(m.vx, m.vy);
      const tx = m.x - (m.vx / sp) * m.len, ty = m.y - (m.vy / sp) * m.len;
      const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
      g.addColorStop(0, `rgba(224, 242, 254, ${0.9 * m.life})`);
      g.addColorStop(0.15, `rgba(56, 189, 248, ${0.6 * m.life})`);
      g.addColorStop(1, 'rgba(41, 121, 255, 0)');
      ctx.beginPath();
      ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty);
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(m.x, m.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${m.life})`;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.9)'; ctx.shadowBlur = 12;
      ctx.fill(); ctx.shadowBlur = 0;
      if (m.life <= 0 || m.y > height + 200 || m.x < -300 || m.x > width + 300) meteors.splice(i, 1);
    }
  }

  // ── Click to launch a burst of sparks + shockwave ring ──
  const sparks = [];
  const rings = [];
  window.addEventListener('pointerdown', (e) => {
    if (document.body.classList.contains('landing-active')) return;
    rings.push({ x: e.clientX, y: e.clientY, r: 4, life: 1 });
    const n = reduceMotion ? 0 : 22;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.3;
      const s = Math.random() * 3.5 + 1.5;
      sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, size: Math.random() * 2 + 1, cyan: Math.random() > 0.5 });
    }
    // Nearby particles get flung outward by the blast
    particles.forEach(p => {
      const dx = p.x - e.clientX, dy = p.y - e.clientY, d = Math.hypot(dx, dy);
      if (d < 220 && d > 0) { p.x += (dx / d) * (220 - d) * 0.25; p.y += (dy / d) * (220 - d) * 0.25; }
    });
  }, { passive: true });

  function drawBursts() {
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += 4.5; r.life -= 0.025;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${r.life * 0.7})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (r.life <= 0) rings.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vx *= 0.95; s.vy = s.vy * 0.95 + 0.04; s.life -= 0.022;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
      ctx.fillStyle = s.cyan ? `rgba(56, 189, 248, ${s.life})` : `rgba(41, 121, 255, ${s.life})`;
      ctx.fill();
      if (s.life <= 0) sparks.splice(i, 1);
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);

    glyphs.forEach(g => { g.update(); g.draw(); });

    // Draw connecting constellation lines
    const maxDist = 125;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDist) {
          const lineAlpha = (1 - dist / maxDist) * 0.16;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(41, 121, 255, ${lineAlpha * 1.6})`;
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
      }
      // Particles near the cursor reach out and link to it
      const mx = particles[i].x - targetMouseX, my = particles[i].y - targetMouseY;
      const md = Math.sqrt(mx * mx + my * my);
      if (md < 190) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(targetMouseX, targetMouseY);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - md / 190) * 0.35})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // Update and draw each particle
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    drawMeteors();
    drawBursts();

    requestAnimationFrame(animateParticles);
  }

  animateParticles();
}

// 3. Parallax Background Shift on Scroll
const bgLightContainer = document.getElementById('bg-light-container');
window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  if (bgLightContainer) {
    bgLightContainer.style.transform = `translateY(${scrolled * 0.12}px)`;
  }
}, { passive: true });

// 3. Sticky header backdrop dynamic update
const appHeader = document.querySelector('.app-header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 30) {
    appHeader.style.borderColor = 'rgba(41, 121, 255, 0.4)';
    appHeader.style.boxShadow = '0 4px 20px rgba(41, 121, 255, 0.25), 0 4px 20px rgba(0,0,0,0.6)';
  } else {
    appHeader.style.borderColor = 'var(--theme-base-300)';
    appHeader.style.boxShadow = 'none';
  }
});

// 4. Smooth reveal observer for cards & project items
const revealElements = document.querySelectorAll(
  '.project-item-sb, .card-sb, .info-panel-lines, .hero-title-huge'
);

// Ensure all portfolio content is visible by default so nothing is ever hidden
revealElements.forEach(el => {
  el.style.opacity = '1';
  el.style.transform = 'translateY(0)';
  el.style.transition = 'all 0.6s cubic-bezier(.615, .19, .305, .91)';
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, 40 * i);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.05 }
);

revealElements.forEach(el => revealObserver.observe(el));

// 5. Active Nav Link Observer
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let currentSection = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      currentSection = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + currentSection) {
      link.classList.add('active');
    }
  });
});

/* ══════════════════════════════════════════════════════════════════
   LANDING INTRO CONTROLLER ("HELLO" -> "PORTFOLIO" -> OPEN PORTFOLIO)
   ══════════════════════════════════════════════════════════════════ */
(function initLandingIntro() {
  const landingScreen = document.getElementById('landing-intro');
  const animatedText = document.getElementById('landing-animated-text');
  const subtext = document.getElementById('landing-subtext');
  const progressBar = document.getElementById('landing-progress-bar');
  const percentVal = document.getElementById('landing-percent');
  const statusCode = document.getElementById('landing-status-code');
  const skipBtn = document.getElementById('landing-skip-btn');

  if (!landingScreen || !animatedText) return;

  // Lock scrolling while intro is running
  document.body.classList.add('landing-active');

  let isFinished = false;

  function updateProgress(percent) {
    const clamped = Math.min(100, Math.max(0, percent));
    if (progressBar) progressBar.style.width = `${clamped}%`;
    if (percentVal) percentVal.textContent = `${Math.round(clamped)}%`;
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function typeWord(word, startProg, endProg, baseSpeed = 100) {
    for (let i = 1; i <= word.length; i++) {
      if (isFinished) return;
      animatedText.textContent = word.slice(0, i);
      const prog = startProg + (i / word.length) * (endProg - startProg);
      updateProgress(prog);
      const jitter = Math.floor(Math.random() * 20) - 10;
      await wait(Math.max(35, baseSpeed + jitter));
    }
  }

  async function deleteWord(speed = 45) {
    const current = animatedText.textContent;
    for (let i = current.length - 1; i >= 0; i--) {
      if (isFinished) return;
      animatedText.textContent = current.slice(0, i);
      await wait(speed);
    }
  }

  function finishAndReveal() {
    if (isFinished) return;
    isFinished = true;

    // Finalize intro UI
    animatedText.textContent = 'portfolio';
    animatedText.classList.add('is-portfolio');
    updateProgress(100);
    if (subtext) subtext.textContent = 'READY // MOUNTING PORTFOLIO';
    if (statusCode) statusCode.textContent = 'STAGE: 04 // MOUNTED';

    setTimeout(() => {
      // Slide up curtain
      landingScreen.classList.add('landing-exit');
      document.body.classList.remove('landing-active');

      // Ensure every single section and card is 100% visible
      const allContent = document.querySelectorAll(
        '.hero-tagline, .hero-title-huge, .hero-bio-lead, .hero-actions-row, .code-window, .project-item-sb, .card-sb, .info-panel-lines'
      );
      allContent.forEach((el, index) => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });

      // Cleanup overlay from accessibility tree after slide completes
      setTimeout(() => {
        landingScreen.style.display = 'none';
      }, 950);
    }, 450);
  }

  // Skip handlers (Only Esc key or click on Skip button)
  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      finishAndReveal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      finishAndReveal();
    }
  });

  // Main animation flow
  async function runSequence() {
    updateProgress(10);
    await wait(180);
    if (isFinished) return;

    // 1. Type "hello"
    if (subtext) subtext.textContent = 'GREETING USER...';
    if (statusCode) statusCode.textContent = 'STAGE: 01 // HELLO';
    await typeWord('hello', 10, 42, 105);
    if (isFinished) return;

    // 2. Pause on "hello"
    await wait(650);
    if (isFinished) return;

    // 3. Backspace "hello"
    if (subtext) subtext.textContent = 'TRANSITIONING CONTEXT...';
    if (statusCode) statusCode.textContent = 'STAGE: 02 // SWITCH';
    await deleteWord(50);
    if (isFinished) return;

    await wait(200);
    if (isFinished) return;

    // 4. Highlight & Type "portfolio"
    animatedText.classList.add('is-portfolio');
    if (subtext) subtext.textContent = 'INITIALIZING PORTFOLIO...';
    if (statusCode) statusCode.textContent = 'STAGE: 03 // PORTFOLIO';
    await typeWord('portfolio', 42, 95, 90);
    if (isFinished) return;

    // 5. Pause to appreciate "portfolio"
    await wait(550);
    if (isFinished) return;

    // 6. Open the portfolio page
    finishAndReveal();
  }

  // Kickoff on load
  runSequence();
})();


/* ══════════════════════════════════════════════════════════════════
   FIELD OPS: Deployment pipeline, interactive terminal, ops status bar
   ══════════════════════════════════════════════════════════════════ */

// 1. Pipeline: steps light up one by one, in a loop, once the section is on screen
(function initPipeline() {
  const pipeline = document.getElementById('fde-pipeline');
  if (!pipeline) return;
  const nodes = [...pipeline.querySelectorAll('.pipe-node')];
  let step = 0;
  let timer = null;

  function tick() {
    nodes.forEach((n, i) => {
      const status = n.querySelector('.pipe-status');
      n.classList.toggle('is-running', i === step);
      n.classList.toggle('is-done', i < step);
      status.textContent = i === step ? 'running…' : i < step ? '✓ done' : 'queued';
    });
    pipeline.style.setProperty('--progress', `${(step / (nodes.length - 1)) * 100}%`);
    step = (step + 1) % (nodes.length + 1);
    if (step === 0) {
      // Short pause with everything done, then loop back to Discover
      nodes.forEach(n => { n.classList.remove('is-running'); n.classList.add('is-done'); n.querySelector('.pipe-status').textContent = '✓ done'; });
    }
  }

  new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !timer) { tick(); timer = setInterval(tick, 1600); }
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    });
  }, { threshold: 0.25 }).observe(pipeline);
})();

// 2. Interactive terminal
(function initTerminal() {
  const out = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  const body = document.getElementById('terminal-body');
  if (!out || !input) return;

  const history = [];
  let histIdx = 0;
  let busy = false;

  const esc = (t) => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function print(html, cls = '') {
    const line = document.createElement('div');
    line.className = 'term-line ' + cls;
    line.innerHTML = html;
    out.appendChild(line);
    body.scrollTop = body.scrollHeight;
  }
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  async function printSlow(lines, delay = 260) {
    busy = true;
    for (const [html, cls] of lines) { print(html, cls); await wait(delay); }
    busy = false;
  }

  const COMMANDS = {
    help: () => print(
      `available commands:<br>` +
      `  <span class="t-cmd">whoami</span>      who is this engineer<br>` +
      `  <span class="t-cmd">deploy</span>      run a (simulated) deployment<br>` +
      `  <span class="t-cmd">projects</span>    list shipped work<br>` +
      `  <span class="t-cmd">skills</span>      show the field kit<br>` +
      `  <span class="t-cmd">contact</span>     how to reach me<br>` +
      `  <span class="t-cmd">sudo hire-me</span> you know what this does<br>` +
      `  <span class="t-cmd">clear</span>       clear the screen`),
    whoami: () => print(
      `<span class="t-key">name</span>      Abhiram Nambiar PK<br>` +
      `<span class="t-key">role</span>      CSE student @ SRM IST · aspiring FDE<br>` +
      `<span class="t-key">focus</span>     data pipelines · APIs · full-stack platforms<br>` +
      `<span class="t-key">base</span>      Kannur, Kerala, India<br>` +
      `<span class="t-key">mode</span>      learn the problem → build → ship → repeat`),
    skills: () => print(
      `<span class="t-key">languages</span>  python, c/c++, javascript, sql, html/css<br>` +
      `<span class="t-key">backend</span>    fastapi, node.js<br>` +
      `<span class="t-key">frontend</span>   react, tailwind css<br>` +
      `<span class="t-key">data</span>       mysql, postgresql, etl, star schema, medallion architecture<br>` +
      `<span class="t-key">tools</span>      git, github, linux, vs code, numpy`),
    projects: () => print(
      `<span class="t-ok">01</span> metadata-warehouse   medallion arch · ETL → MySQL · star schema · FastAPI<br>` +
      `<span class="t-ok">02</span> flood-research-portal react · supabase auth · role-based access · GIS/KML<br>` +
      `<span class="t-ok">03</span> oss-discovery        client-side search index · multi-criteria filters<br>` +
      `<span class="t-dim">→ github.com/abhiram-nambiar</span>`),
    contact: () => print(`email   <a href="mailto:abhiram.nambiar44@gmail.com">abhiram.nambiar44@gmail.com</a><br>github  <a href="https://github.com/abhiram-nambiar" target="_blank">github.com/abhiram-nambiar</a><br>linkedin <a href="https://linkedin.com/in/abhiram-nambiar" target="_blank">linkedin.com/in/abhiram-nambiar</a>`),
    clear: () => { out.innerHTML = ''; },
    ls: () => print(`about.txt  projects/  toolkit.lock  deploy.sh`),
    'cat about.txt': () => COMMANDS.whoami(),
    './deploy.sh': () => COMMANDS.deploy(),
    deploy: () => printSlow([
      [`<span class="t-dim">[00:00]</span> ▸ connecting to client environment…`],
      [`<span class="t-dim">[00:01]</span> ▸ discovery: interviewing users <span class="t-ok">✓</span>`],
      [`<span class="t-dim">[00:02]</span> ▸ prototype: building working demo <span class="t-ok">✓</span>`],
      [`<span class="t-dim">[00:03]</span> ▸ integrate: mapping data sources <span class="t-ok">✓</span>`],
      [`<span class="t-dim">[00:04]</span> ▸ tests: <span class="t-ok">all passing</span>`],
      [`<span class="t-dim">[00:05]</span> ▸ shipping to production…`],
      [`<span class="t-ok">✔ deployed.</span> users are happy. starting next iteration ↻`, 't-strong'],
    ], 380),
    'sudo hire-me': () => printSlow([
      [`[sudo] password for recruiter: ********`],
      [`<span class="t-ok">✔ permission granted.</span> opening mail client…`, 't-strong'],
    ], 500).then(() => { window.location.href = 'mailto:abhiram.nambiar44@gmail.com?subject=Let%27s%20talk%20about%20a%20role'; }),
    'hire-me': () => print(`<span class="t-err">permission denied.</span> try <span class="t-cmd">sudo hire-me</span>`),
    sudo: () => print(`usage: sudo &lt;command&gt;. maybe try <span class="t-cmd">sudo hire-me</span>?`),
  };

  function run(raw) {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    print(`<span class="term-prompt">abhiram@field-ops:~$</span> ${esc(raw)}`, 't-echo');
    if (!cmd) return;
    history.push(raw); histIdx = history.length;
    const fn = COMMANDS[cmd];
    if (fn) fn();
    else print(`<span class="t-err">command not found:</span> ${esc(cmd)}. type <span class="t-cmd">help</span>`);
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !busy) { run(input.value); input.value = ''; }
    else if (e.key === 'ArrowUp' && history.length) { histIdx = Math.max(0, histIdx - 1); input.value = history[histIdx]; e.preventDefault(); }
    else if (e.key === 'ArrowDown' && history.length) { histIdx = Math.min(history.length, histIdx + 1); input.value = history[histIdx] || ''; e.preventDefault(); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const match = Object.keys(COMMANDS).find(c => c.startsWith(input.value.toLowerCase()) && input.value);
      if (match) input.value = match;
    }
  });

  document.querySelectorAll('.terminal-hints button').forEach(btn => {
    btn.addEventListener('click', () => { if (!busy) run(btn.dataset.cmd); input.focus({ preventScroll: true }); });
  });
  body.addEventListener('click', () => input.focus({ preventScroll: true }));

  // Boot message when the terminal first scrolls into view
  let booted = false;
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting && !booted) {
      booted = true; obs.disconnect();
      printSlow([
        [`<span class="t-dim">field-ops shell v1.0. session opened</span>`],
        [`welcome, visitor. type <span class="t-cmd">help</span> or click a command below.`],
      ], 350);
    }
  }, { threshold: 0.4 }).observe(body);
})();

// 3. Ops status bar: live IST clock, uptime, current section
(function initStatusBar() {
  const clock = document.getElementById('ops-clock');
  const uptime = document.getElementById('ops-uptime');
  const sectionEl = document.getElementById('ops-section');
  if (!clock) return;
  const start = Date.now();
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

  setInterval(() => {
    clock.textContent = fmt.format(new Date());
    const s = Math.floor((Date.now() - start) / 1000);
    uptime.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }, 1000);

  window.addEventListener('scroll', () => {
    let current = 'profile';
    document.querySelectorAll('section[id]').forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    sectionEl.textContent = current;
  }, { passive: true });
})();

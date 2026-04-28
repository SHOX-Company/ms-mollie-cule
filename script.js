/* Ms Mollie Cule — Flagship V3
   Qty sync · sticky bar · scroll reveal · hero particles
   ─────────────────────────────────────────────────────── */

(function () {
  'use strict';

  const CHECKOUT_BASE = '#checkout'; // UPDATE: replace with live Shopify URL
  const QTY_MIN = 1;
  const QTY_MAX = 10;
  let qty = 1;

  /* ── DOM ─────────────────────────────────────────── */
  const hero      = document.getElementById('hero');
  const siteNav   = document.getElementById('siteNav');
  const navCTA    = document.getElementById('navCTA');
  const stickyBar = document.getElementById('stickyBar');
  const purMinus  = document.getElementById('purMinus');
  const purPlus   = document.getElementById('purPlus');
  const purQtyVal = document.getElementById('purQtyVal');
  const allCTAs   = document.querySelectorAll('[data-cta]');

  /* ── Qty sync ────────────────────────────────────── */
  function renderQty() {
    purQtyVal.textContent = qty;
    purMinus.disabled = qty <= QTY_MIN;
    purPlus.disabled  = qty >= QTY_MAX;
    const href = qty > 1 ? `${CHECKOUT_BASE}?qty=${qty}` : CHECKOUT_BASE;
    allCTAs.forEach(el => el.setAttribute('href', href));
  }

  purMinus.addEventListener('click', () => { if (qty > QTY_MIN) { qty--; renderQty(); } });
  purPlus.addEventListener('click',  () => { if (qty < QTY_MAX) { qty++; renderQty(); } });

  /* ── Sticky bar + nav scroll state ──────────────── */
  function applyScrollState(past) {
    stickyBar.classList.toggle('is-visible', past);
    stickyBar.setAttribute('aria-hidden', past ? 'false' : 'true');
    navCTA.classList.toggle('is-visible', past);
    navCTA.setAttribute('aria-hidden', past ? 'false' : 'true');
    siteNav.classList.toggle('is-scrolled', past);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => applyScrollState(!entry.isIntersecting),
      { threshold: 0 }
    ).observe(hero);
  } else {
    window.addEventListener('scroll', () => {
      applyScrollState(hero.getBoundingClientRect().bottom < 0);
    }, { passive: true });
  }

  /* ── Scroll reveal ───────────────────────────────── */
  const revealEls = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      }),
      { threshold: 0.08 }
    );
    revealEls.forEach(el => obs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  }

  /* ── Hero particle canvas ────────────────────────── */
  (function initParticles() {
    const container = document.querySelector('.hero-particles');
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId;

    function resize() {
      canvas.width  = hero.offsetWidth;
      canvas.height = hero.offsetHeight;
    }

    function makeParticle() {
      const roll = Math.random();
      let color;
      if (roll < 0.42)      color = '0,229,255';   // cyan
      else if (roll < 0.68) color = '255,0,180';   // magenta
      else if (roll < 0.84) color = '255,140,0';   // gold/orange
      else                  color = '140,0,255';   // violet
      return {
        x:     Math.random() * canvas.width,
        y:     Math.random() * canvas.height,
        r:     Math.random() * 1.8 + 0.2,
        vx:    (Math.random() - 0.5) * 0.24,
        vy:    (Math.random() - 0.5) * 0.24,
        o:     Math.random() * 0.50 + 0.10,
        fade:  Math.random() < 0.5 ? 1 : -1,
        color,
      };
    }

    function populate() {
      const count = Math.min(
        Math.floor((canvas.width * canvas.height) / 4800),
        130
      );
      particles = Array.from({ length: count }, makeParticle);
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.o += p.fade * 0.0038;
        if (p.o > 0.62 || p.o < 0.08) p.fade *= -1;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.o.toFixed(3)})`;
        ctx.fill();
      });
      rafId = requestAnimationFrame(draw);
    }

    resize();
    populate();
    draw();

    window.addEventListener('resize', () => { resize(); populate(); }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else draw();
    });
  }());

  /* ── Init ────────────────────────────────────────── */
  renderQty();

}());

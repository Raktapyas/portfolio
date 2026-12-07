/* ============================================================
   RAKTAPYAS // SYSTEM 06 — cursor story
   Pixel crosshair, fading phosphor trail, click ripples, lore
   readout, and cartridge tilt. Desktop + fine pointer only.
   ============================================================ */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = window.matchMedia('(pointer: coarse)');

export function initCursorStory() {
  if (reducedMotion.matches || coarsePointer.matches) return;

  const canvas = document.getElementById('cursorStory');
  const crosshair = document.getElementById('cursorCrosshair');
  const readout = document.getElementById('loreReadout');
  const announce = document.getElementById('loreAnnounce');
  if (!canvas || !crosshair) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const body = document.body;
  body.classList.add('has-custom-cursor');

  const trail = [];
  const ripples = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = !document.hidden;
  let lastX = 0;
  let lastY = 0;
  let color = readAccent();

  let hoveredCard = null;
  let loreNode = null;
  let loreText = '';
  let typed = 0;
  let typeTimer = 0;

  function readAccent() {
    return (
      getComputedStyle(document.documentElement).getPropertyValue('--t-field-hover').trim() ||
      '#ff3b5c'
    );
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function schedule() {
    if (frame || !visible) return;
    frame = window.requestAnimationFrame(draw);
  }

  function draw() {
    frame = 0;
    ctx.clearRect(0, 0, width, height);

    for (let i = trail.length - 1; i >= 0; i -= 1) {
      const point = trail[i];
      point.life -= 0.035;
      point.size *= 0.97;

      if (point.life <= 0) {
        trail.splice(i, 1);
        continue;
      }

      const size = Math.max(point.size, 1);
      ctx.globalAlpha = point.life;
      ctx.fillStyle = point.color;
      ctx.fillRect(point.x - size / 2, point.y - size / 2, size, size);
    }

    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const ripple = ripples[i];
      ripple.radius += 2.4;
      ripple.life -= 0.03;

      if (ripple.life <= 0) {
        ripples.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = ripple.life;
      ctx.strokeStyle = ripple.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        ripple.x - ripple.radius,
        ripple.y - ripple.radius,
        ripple.radius * 2,
        ripple.radius * 2
      );
    }

    ctx.globalAlpha = 1;

    if (trail.length > 0 || ripples.length > 0) schedule();
  }

  function clearCard() {
    if (!hoveredCard) return;
    hoveredCard.classList.remove('is-hovering');
    hoveredCard.style.removeProperty('--tilt-x');
    hoveredCard.style.removeProperty('--tilt-y');
    hoveredCard = null;
  }

  function tiltCard(card, x, y) {
    if (card !== hoveredCard) {
      clearCard();
      hoveredCard = card;
      hoveredCard.classList.add('is-hovering');
    }

    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const tiltX = (((y - rect.top) / rect.height) - 0.5) * -6;
    const tiltY = (((x - rect.left) / rect.width) - 0.5) * 8;
    card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
  }

  function showLore(node) {
    if (!readout) return;
    if (node === loreNode) return;

    loreNode = node;
    window.clearInterval(typeTimer);
    typed = 0;
    loreText = node ? node.dataset.lore || '' : '';
    readout.textContent = '';

    if (!node) {
      readout.classList.remove('is-active');
      if (announce) announce.textContent = '';
      return;
    }

    readout.classList.add('is-active');

    typeTimer = window.setInterval(() => {
      typed += 2;
      readout.textContent = loreText.slice(0, typed);

      if (typed >= loreText.length) {
        window.clearInterval(typeTimer);
        if (announce) announce.textContent = loreText;
      }
    }, 18);
  }

  function onMove(event) {
    if (reducedMotion.matches) return;

    const x = event.clientX;
    const y = event.clientY;

    crosshair.classList.add('is-visible');
    crosshair.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    body.classList.add('has-custom-cursor');

    const deltaX = x - lastX;
    const deltaY = y - lastY;

    if (deltaX * deltaX + deltaY * deltaY > 10) {
      trail.push({
        x,
        y,
        life: 1,
        size: 3 + Math.random() * 3,
        color,
      });

      if (trail.length > 48) trail.shift();

      lastX = x;
      lastY = y;
      schedule();
    }

    const target = event.target instanceof Element ? event.target : null;
    const interactive = target
      ? target.closest('a, button, [role="radio"], summary')
      : null;
    crosshair.classList.toggle('is-active', Boolean(interactive));

    tiltCard(target ? target.closest('a.cartridge:not(.cartridge--cta)') : null, x, y);
    showLore(target ? target.closest('[data-lore]') : null);
  }

  function onLeave() {
    clearCard();
    showLore(null);
    crosshair.classList.remove('is-visible');
  }

  function onDown(event) {
    if (reducedMotion.matches) return;

    ripples.push({
      x: event.clientX,
      y: event.clientY,
      radius: 4,
      life: 1,
      color,
    });
    schedule();
  }

  function onThemeChange() {
    color = readAccent();
  }

  function onVisibility() {
    visible = !document.hidden;

    if (visible) {
      if (trail.length > 0 || ripples.length > 0) schedule();
      return;
    }

    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function onMotionChange() {
    if (!reducedMotion.matches) return;
    body.classList.remove('has-custom-cursor');
    crosshair.classList.remove('is-visible');
    clearCard();
    showLore(null);
    trail.length = 0;
    ripples.length = 0;

    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  resize();

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  window.addEventListener('blur', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('themechange', onThemeChange);
  reducedMotion.addEventListener('change', onMotionChange);
}

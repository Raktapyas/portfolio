/* ============================================================
   RAKTAPYAS — interactive pixel field
   A fixed full-viewport canvas behind the hero. Drifting noise,
   a RAKTAPYAS bitmap mask, pointer glow, click ripples, and
   smooth theme recoloring.
   ============================================================ */

const WORD = 'RAKTAPYAS';
const WORD_COLS = 53;
const WORD_ROWS = 7;
const NOISE_SIZE = 64;
const TARGET_CELLS = 4500;

const GLYPHS = {
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
};

const WORD_MASK = (() => {
  const mask = new Uint8Array(WORD_COLS * WORD_ROWS);
  let offset = 0;

  for (const letter of WORD) {
    const glyph = GLYPHS[letter];
    for (let y = 0; y < WORD_ROWS; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        if (glyph[y][x] === '1') mask[y * WORD_COLS + offset + x] = 1;
      }
    }
    offset += 6;
  }

  return mask;
})();

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (from, to, amount) => from + (to - from) * amount;
const smoothstep = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOut = (t) => 1 - (1 - t) ** 3;

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildNoise(seed) {
  const random = mulberry32(seed);
  const raw = new Float32Array(NOISE_SIZE * NOISE_SIZE);
  const smooth = new Float32Array(NOISE_SIZE * NOISE_SIZE);

  for (let i = 0; i < raw.length; i += 1) raw[i] = random();

  for (let y = 0; y < NOISE_SIZE; y += 1) {
    for (let x = 0; x < NOISE_SIZE; x += 1) {
      let total = 0;
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          const nx = (x + ox + NOISE_SIZE) % NOISE_SIZE;
          const ny = (y + oy + NOISE_SIZE) % NOISE_SIZE;
          total += raw[ny * NOISE_SIZE + nx];
        }
      }
      smooth[y * NOISE_SIZE + x] = total / 9;
    }
  }

  let min = Infinity;
  let max = -Infinity;
  for (const value of smooth) {
    if (value < min) min = value;
    if (value > max) max = value;
  }

  const span = max - min || 1;
  for (let i = 0; i < smooth.length; i += 1) smooth[i] = (smooth[i] - min) / span;

  return smooth;
}

function sampleNoise(noise, x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const wrap = (value) => ((value % NOISE_SIZE) + NOISE_SIZE) % NOISE_SIZE;
  const x1 = wrap(x0);
  const x2 = wrap(x0 + 1);
  const y1 = wrap(y0);
  const y2 = wrap(y0 + 1);

  const top = lerp(noise[y1 * NOISE_SIZE + x1], noise[y1 * NOISE_SIZE + x2], sx);
  const bottom = lerp(noise[y2 * NOISE_SIZE + x1], noise[y2 * NOISE_SIZE + x2], sx);
  return lerp(top, bottom, sy);
}

function fieldNoise(x, y, time) {
  const first = sampleNoise(noiseA, x * 0.085 + time * 0.00011, y * 0.085 - time * 0.00007);
  const second = sampleNoise(noiseB, x * 0.22 - time * 0.00017, y * 0.22 + time * 0.00013);
  return first * 0.72 + second * 0.28;
}

const noiseA = buildNoise(0x9d2c5680);
const noiseB = buildNoise(0x2545f491);

function makeColorParser() {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  return (value, fallback) => {
    if (!context) return [0, 0, 0];
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = '#000';
    context.fillStyle = value || fallback || '#000';
    context.fillRect(0, 0, 1, 1);
    const data = context.getImageData(0, 0, 1, 1).data;
    return [data[0], data[1], data[2]];
  };
}

const parseColor = makeColorParser();

function readThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name, fallback) => parseColor(styles.getPropertyValue(name).trim(), fallback);

  return {
    bg: read('--t-field-bg', '#0b0c12'),
    dim: read('--t-field-dim', '#3a2028'),
    mid: read('--t-field-mid', '#7a0a20'),
    lit: read('--t-field-lit', '#e01e37'),
    hover: read('--t-field-hover', '#ff3b5c'),
    crest: read('--t-field-crest', '#ffb3c1'),
  };
}

function mixColor(from, to, amount) {
  return [
    Math.round(lerp(from[0], to[0], amount)),
    Math.round(lerp(from[1], to[1], amount)),
    Math.round(lerp(from[2], to[2], amount)),
  ];
}

function blendColors(from, to, amount) {
  return {
    bg: mixColor(from.bg, to.bg, amount),
    dim: mixColor(from.dim, to.dim, amount),
    mid: mixColor(from.mid, to.mid, amount),
    lit: mixColor(from.lit, to.lit, amount),
    hover: mixColor(from.hover, to.hover, amount),
    crest: mixColor(from.crest, to.crest, amount),
  };
}

function rgb(color) {
  return `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
}

function buildPalette(colors) {
  const stops = [colors.dim, colors.mid, colors.lit, colors.hover, colors.crest];
  const palette = [];

  for (let level = 0; level < 8; level += 1) {
    const scaled = (level / 7) * (stops.length - 1);
    const index = Math.min(stops.length - 2, Math.floor(scaled));
    palette.push(rgb(mixColor(stops[index], stops[index + 1], scaled - index)));
  }

  return palette;
}

export function createPixelField(canvas) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new TypeError('createPixelField: canvas must be an HTMLCanvasElement');
  }

  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('createPixelField: 2D context unavailable');

  const hero = document.querySelector('.hero');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let width = 0;
  let height = 0;
  let cell = 16;
  let cols = 0;
  let rows = 0;
  let wordX = 0;
  let wordY = 0;
  let wordWidth = 0;
  let wordHeight = 0;
  let pointer = null;
  let ripples = [];
  let palette = [];
  let colors = readThemeColors();
  let transitionFrom = null;
  let transitionTo = null;
  let transitionStart = 0;
  let running = false;
  let raf = 0;
  let visible = true;
  let destroyed = false;

  palette = buildPalette(colors);

  function computeWordmark() {
    wordWidth = Math.min(width * 0.84, 1120);
    wordHeight = wordWidth * (WORD_ROWS / WORD_COLS);
    wordX = (width - wordWidth) / 2;
    wordY = height * (width < 700 ? 0.33 : 0.46) - wordHeight / 2;
  }

  function isWordmarkCell(centerX, centerY) {
    if (
      centerX < wordX ||
      centerX >= wordX + wordWidth ||
      centerY < wordY ||
      centerY >= wordY + wordHeight
    ) {
      return false;
    }

    const u = Math.floor(((centerX - wordX) / wordWidth) * WORD_COLS);
    const v = Math.floor(((centerY - wordY) / wordHeight) * WORD_ROWS);
    return WORD_MASK[v * WORD_COLS + u] === 1;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    cell = Math.max(14, Math.round(Math.sqrt((width * height) / TARGET_CELLS)));
    cols = Math.ceil(width / cell);
    rows = Math.ceil(height / cell);

    computeWordmark();

    if (reducedMotion.matches) {
      renderFrame(performance.now());
    }
  }

  function currentColors(now) {
    if (transitionFrom && transitionTo) {
      const progress = clamp((now - transitionStart) / 400, 0, 1);
      const blended = blendColors(transitionFrom, transitionTo, easeOut(progress));
      if (progress >= 1) {
        colors = transitionTo;
        transitionFrom = null;
        transitionTo = null;
        palette = buildPalette(colors);
      }
      return blended;
    }

    return colors;
  }

  function pruneRipples(now) {
    ripples = ripples.filter((ripple) => (now - ripple.start) / 900 < 1);
  }

  function rippleStrength(centerX, centerY, now) {
    let strength = 0;
    const maxRadius = Math.min(width, height) * 0.55;
    const thickness = Math.max(28, cell * 3);

    for (const ripple of ripples) {
      const progress = (now - ripple.start) / 900;
      if (progress >= 1) continue;

      const distance = Math.hypot(centerX - ripple.x, centerY - ripple.y);
      const radius = progress * maxRadius;
      const ring = Math.max(0, 1 - Math.abs(distance - radius) / thickness) * (1 - progress);
      if (ring > strength) strength = ring;
    }

    return strength * 1.05;
  }

  function renderFrame(now) {
    const activeColors = currentColors(now);
    const activePalette = transitionFrom ? buildPalette(activeColors) : palette;
    const baseCell = mixColor(activeColors.bg, activeColors.dim, 0.34);
    const pointerRadius = Math.max(80, Math.min(width, height) * 0.2);
    const gap = cell > 16 ? 2 : 1;
    const size = cell - gap;

    pruneRipples(now);

    context.fillStyle = rgb(activeColors.bg);
    context.fillRect(0, 0, width, height);

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const centerX = (col + 0.5) * cell;
        const centerY = (row + 0.5) * cell;
        const x = col * cell + gap / 2;
        const y = row * cell + gap / 2;

        const noise = fieldNoise(col, row, now);

        context.fillStyle = rgb(baseCell);
        context.fillRect(x, y, size, size);

        let intensity = 0;

        if (noise > 0.62) {
          intensity = smoothstep(0.62, 0.96, noise) * 0.36;
        }

        if (isWordmarkCell(centerX, centerY)) {
          intensity = Math.max(intensity, 0.3 + noise * 0.12);
        }

        if (pointer) {
          const distance = Math.hypot(centerX - pointer.x, centerY - pointer.y);
          if (distance < pointerRadius) {
            const glow = 1 - distance / pointerRadius;
            intensity += glow * glow * 0.95;
          }
        }

        if (ripples.length > 0) {
          intensity = Math.max(intensity, rippleStrength(centerX, centerY, now));
        }

        if (intensity <= 0.04) continue;

        const level = Math.min(7, Math.floor(clamp(intensity, 0, 1) * 7.999));
        context.fillStyle = activePalette[level];
        context.fillRect(x, y, size, size);
      }
    }
  }

  function loop(now) {
    if (!running || destroyed) return;
    renderFrame(now);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || destroyed || reducedMotion.matches) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function sync() {
    if (visible && !document.hidden && !reducedMotion.matches) start();
    else stop();
  }

  function onPointerMove(event) {
    if (reducedMotion.matches) return;
    pointer = { x: event.clientX, y: event.clientY };
    sync();
  }

  function onPointerLeave() {
    pointer = null;
  }

  function onPointerDown(event) {
    if (reducedMotion.matches) return;
    if (event.target.closest('a, button, input, textarea, select, [role="button"]')) return;

    ripples.push({ x: event.clientX, y: event.clientY, start: performance.now() });
    if (ripples.length > 6) ripples.shift();
    sync();
  }

  function onThemeChange() {
    const next = readThemeColors();

    if (reducedMotion.matches) {
      colors = next;
      transitionFrom = null;
      transitionTo = null;
      palette = buildPalette(colors);
      renderFrame(performance.now());
      return;
    }

    transitionFrom = colors;
    transitionTo = next;
    transitionStart = performance.now();

    if (!visible || document.hidden) {
      colors = next;
      transitionFrom = null;
      transitionTo = null;
      palette = buildPalette(colors);
      return;
    }

    sync();
  }

  const onResize = () => resize();
  const onVisibility = () => sync();
  const onReducedMotion = () => {
    if (reducedMotion.matches) {
      stop();
      colors = transitionTo || colors;
      transitionFrom = null;
      transitionTo = null;
      palette = buildPalette(colors);
      renderFrame(performance.now());
    } else {
      sync();
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      sync();
    },
    { threshold: 0.05 }
  );

  const heroTarget = hero || canvas;
  observer.observe(heroTarget);

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('themechange', onThemeChange);
  document.addEventListener('visibilitychange', onVisibility);
  reducedMotion.addEventListener('change', onReducedMotion);

  if (heroTarget) {
    heroTarget.addEventListener('pointermove', onPointerMove, { passive: true });
    heroTarget.addEventListener('pointerleave', onPointerLeave);
    heroTarget.addEventListener('pointerdown', onPointerDown);
  }

  resize();
  renderFrame(performance.now());
  sync();

  return {
    destroy() {
      destroyed = true;
      stop();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('themechange', onThemeChange);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMotion.removeEventListener('change', onReducedMotion);

      if (heroTarget) {
        heroTarget.removeEventListener('pointermove', onPointerMove);
        heroTarget.removeEventListener('pointerleave', onPointerLeave);
        heroTarget.removeEventListener('pointerdown', onPointerDown);
      }
    },
  };
}

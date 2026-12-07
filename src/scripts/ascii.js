/* ============================================================
   RAKTAPYAS // SYSTEM 06 — ASCII terminal level
   Wraps the existing AsciiEngine: wordmark fallback, accent
   tracking, and visibility-gated start/stop.
   ============================================================ */

import AsciiEngine from './ascii-engine.js';
import { THEMES } from '../lib/themes.js';

const WORDMARK_FAMILY = '"JetBrains Mono", "Courier New", monospace';
const coarsePointer = window.matchMedia('(pointer: coarse)');

function readAccent() {
  return (
    getComputedStyle(document.documentElement).getPropertyValue('--t-field-hover').trim() ||
    '#ff3b5c'
  );
}

let accent = readAccent();

function updatePaletteLabel(id) {
  const label = document.getElementById('asciiPalette');
  if (!label) return;

  const theme = THEMES.find((item) => item.id === id);
  label.textContent = theme ? theme.label : id;
}

function renderWordmark(text = 'RAKTAPYAS', width = 1200) {
  const probe = document.createElement('canvas');
  const measure = probe.getContext('2d');
  const maxWidth = width * 0.92;

  let size = 320;
  do {
    measure.font = `900 ${size}px ${WORDMARK_FAMILY}`;
    size -= 4;
  } while (measure.measureText(text).width > maxWidth && size > 12);

  const font = `900 ${size}px ${WORDMARK_FAMILY}`;
  const height = Math.ceil(size * 0.78);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d', { alpha: false });
  context.fillStyle = '#000';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#fff';
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, width / 2, height / 2);
  return canvas;
}

async function loadWithFallback(engine, source, text) {
  try {
    if (!source) throw new Error('No ASCII source configured');
    await engine.load(source);
    return false;
  } catch {
    await engine.load(renderWordmark(text));
    return true;
  }
}

export function initAscii() {
  const stage = document.getElementById('asciiStage');
  if (!stage) return;

  accent = readAccent();
  updatePaletteLabel(document.documentElement.dataset.theme);

  const engine = new AsciiEngine(stage, {
    fontSize: 15,
    fontWeight: 600,
    fontFamily: WORDMARK_FAMILY,
    density: ' .:-=+*#%@',
    color: () => accent,
    background: null,
    fit: 'stretch',
    gamma: 1.05,
    morphSpeed: 8,
    pointerRadius: 120,
    pointerStrength: 0.9,
    ambient: !coarsePointer.matches,
    glitchChance: 0.0012,
    glitchInterval: 110,
    maxDPR: 2,
  });

  let loaded = false;
  let visible = false;
  let fallback = false;
  let refreshTimer = 0;

  const sync = () => {
    if (loaded && visible) engine.start();
    else engine.stop();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      sync();
    },
    { threshold: 0.15 }
  );

  observer.observe(stage);

  const boot = async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    fallback = await loadWithFallback(engine, stage.dataset.src, 'RAKTAPYAS');
    loaded = true;
    sync();
  };

  window.addEventListener(
    'resize',
    () => {
      if (!fallback || !loaded) return;

      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(async () => {
        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        await engine.load(renderWordmark('RAKTAPYAS'));
        sync();
      }, 200);
    },
    { passive: true }
  );

  window.addEventListener('themechange', (event) => {
    accent = readAccent();
    updatePaletteLabel(event.detail);
  });

  if (import.meta.env.DEV) window.asciiEngine = engine;
  boot();
}

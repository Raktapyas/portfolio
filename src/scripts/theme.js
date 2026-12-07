/* ============================================================
   RAKTAPYAS // SYSTEM 06 — theme controller
   Four CRT palettes, one data-theme attribute, one storage key.
   ============================================================ */

import { THEMES, DEFAULT_THEME, isValidTheme, nextTheme } from '../lib/themes.js';

const STORAGE_KEY = 'raktapyas-theme';
const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function getTheme() {
  const current = root.dataset.theme;
  if (current && isValidTheme(current)) return current;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && isValidTheme(saved)) return saved;
  } catch {
    /* Storage can be unavailable in private contexts. */
  }

  return DEFAULT_THEME;
}

function updateSwitcher(id) {
  document.querySelectorAll('[data-theme-option]').forEach((button) => {
    const checked = button.dataset.themeOption === id;
    button.setAttribute('aria-checked', String(checked));
    button.tabIndex = checked ? 0 : -1;
  });
}

function updateMetaColor() {
  const meta = document.getElementById('themeColor');
  if (!meta) return;

  const background = getComputedStyle(root).getPropertyValue('--t-bg').trim();
  if (background) meta.setAttribute('content', background);
}

function commitTheme(id) {
  root.dataset.theme = id;

  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* Persisting is best-effort. */
  }

  updateSwitcher(id);
  updateMetaColor();
  window.dispatchEvent(new CustomEvent('themechange', { detail: id }));
}

export function applyTheme(id, options = {}) {
  const next = isValidTheme(id) ? id : DEFAULT_THEME;
  const animate = options.animate !== false;

  if (animate && !reducedMotion.matches && typeof document.startViewTransition === 'function') {
    try {
      document.startViewTransition(() => commitTheme(next));
      return;
    } catch {
      /* Fall through to the immediate path. */
    }
  }

  commitTheme(next);
}

export function cycleTheme() {
  applyTheme(nextTheme(getTheme()));
}

function bindEvents() {
  document.addEventListener('click', (event) => {
    const trigger =
      event.target instanceof Element ? event.target.closest('[data-theme-option]') : null;
    if (!trigger) return;
    applyTheme(trigger.dataset.themeOption);
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;

    const radio =
      event.target instanceof Element ? event.target.closest('[data-theme-option]') : null;
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];

    if (radio && move) {
      event.preventDefault();
      const index = THEMES.findIndex((theme) => theme.id === getTheme());
      const next = THEMES[(index + move + THEMES.length) % THEMES.length];
      applyTheme(next.id);

      const group = radio.closest('[role="radiogroup"]');
      const target = group ? group.querySelector(`[data-theme-option="${next.id}"]`) : null;
      (target || radio).focus();
      return;
    }

    if (event.key.toLowerCase() !== 't') return;

    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
    ) {
      return;
    }

    cycleTheme();
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) applyTheme(getTheme(), { animate: false });
  });
}

export function initTheme() {
  const initial = getTheme();
  root.dataset.theme = initial;
  updateSwitcher(initial);
  updateMetaColor();
  bindEvents();
}

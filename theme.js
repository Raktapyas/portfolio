/* ============================================================
   RAKTAPYAS — theme controller
   Four palettes, one data-theme attribute, one localStorage key.
   ============================================================ */

export const THEMES = Object.freeze([
  {
    id: 'crimson',
    label: 'Dark Crimson',
    hint: 'Default · server-room red',
    colors: ['#e01e37', '#13141c', '#1f2230', '#ff3b5c'],
  },
  {
    id: 'tokyo-night',
    label: 'Tokyo Night',
    hint: 'Neon green on midnight',
    colors: ['#9ece6a', '#1a1b26', '#1f2230', '#bbdd97'],
  },
  {
    id: 'gruvbox',
    label: 'Gruvbox',
    hint: 'Warm retro terminal',
    colors: ['#7daea3', '#282828', '#32302f', '#a4c6bf'],
  },
  {
    id: 'catppuccin',
    label: 'Catppuccin',
    hint: 'Soft blue on mocha',
    colors: ['#89b4fa', '#1e1e2e', '#282839', '#accafc'],
  },
]);

const STORAGE_KEY = 'raktapyas-theme';
const DEFAULT_THEME = 'crimson';
const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const isValidTheme = (id) => THEMES.some((theme) => theme.id === id);

export function getTheme() {
  const current = root.dataset.theme;
  if (current && isValidTheme(current)) return current;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && isValidTheme(saved)) return saved;
  } catch (error) {
    /* Storage can be unavailable in private contexts. */
  }

  return DEFAULT_THEME;
}

function updateSwitcher(id) {
  document.querySelectorAll('[data-theme-option]').forEach((button) => {
    button.setAttribute('aria-checked', String(button.dataset.themeOption === id));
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
  } catch (error) {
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
    } catch (error) {
      /* Fall through to the immediate path. */
    }
  }

  commitTheme(next);
}

export function cycleTheme() {
  const current = getTheme();
  const index = THEMES.findIndex((theme) => theme.id === current);
  const next = THEMES[(index + 1) % THEMES.length];
  applyTheme(next.id);
}

function renderThemeGrid() {
  const grid = document.getElementById('themeGrid');
  if (!grid || grid.children.length > 0) return;

  grid.innerHTML = THEMES.map(
    (theme) => `
      <button class="theme-card" type="button" role="radio" data-theme-option="${theme.id}" aria-checked="false">
        <span class="theme-preview" aria-hidden="true">
          ${theme.colors.map((color) => `<span style="--c:${color}"></span>`).join('')}
        </span>
        <span class="theme-card__name">${theme.label}</span>
        <span class="theme-card__hint">${theme.hint}</span>
      </button>`
  ).join('');
}

function bindEvents() {
  document.addEventListener('click', (event) => {
    const trigger = event.target instanceof Element ? event.target.closest('[data-theme-option]') : null;
    if (!trigger) return;
    applyTheme(trigger.dataset.themeOption);
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;

    const radio = event.target instanceof Element ? event.target.closest('[data-theme-option]') : null;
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
    /* Re-apply the current theme without a view transition when motion changes. */
    if (reducedMotion.matches) applyTheme(getTheme(), { animate: false });
  });
}

export function initTheme() {
  renderThemeGrid();
  const initial = getTheme();

  root.classList.add('no-transitions');
  commitTheme(initial);
  bindEvents();

  requestAnimationFrame(() => {
    requestAnimationFrame(() => root.classList.remove('no-transitions'));
  });
}

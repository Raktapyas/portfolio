import { THEMES, initTheme } from './theme.js';
import { createPixelField } from './pixel-field.js';
import AsciiEngine from './ascii-engine.js';

/* ============================================================
   Data
   ============================================================ */

const SKILLS = [
  ['Laravel core / Eloquent', 95],
  ['Filament · TALL admin', 90],
  ['MySQL / PostgreSQL', 90],
  ['Linux · Bash', 90],
  ['Docker · Laravel Sail', 85],
  ['Tailwind CSS', 85],
  ['Git / GitHub', 85],
  ['Vue.js', 80],
  ['JavaScript ES6+', 80],
  ['Auth · Breeze · Sanctum', 88],
];

const WORK = [
  ['Himalaydoo', 'himalaydoo.com', 'https://www.himalaydoo.com', 'Food logistics', 'Ordering engineered like a supply line. Hot cargo, zero friction.'],
  ['Karnali Mart', 'karnalimart.com', 'https://www.karnalimart.com', 'Organic e-commerce', 'The frontier marketplace dragged online. Commerce without borders.'],
  ['Maya Sherpa', 'mayasherpa.com', 'https://www.mayasherpa.com', 'Media hub', 'A personal and media domain rendered at full fidelity.'],
  ['Nitin Chand', 'nitinchand.com', 'https://www.nitinchand.com', 'Identity node', 'Sharp, fast, unmistakable — a name forged into a domain.'],
  ['Prime Jagga', 'primejagga.com', 'https://www.primejagga.com', 'Real estate portal', 'Every plot indexed. Every boundary mapped. Every deal instant.'],
  ['Shrijana Medical', 'shrijanamedical.com', 'https://www.shrijanamedical.com', 'Healthcare portal', 'Pharmacy-grade interface. Diagnostic channels with zero trust debt.'],
  ['Swade Adda', 'swadeadda.com', 'https://www.swadeadda.com', 'Food delivery system', 'Multi-category dispatch — the table always wins.'],
  ['Swan Disability', 'swandisabilityservice.com.au', 'https://www.swandisabilityservice.com.au', 'Care protocol · AU', 'International service portal built for dignity, engineered for scale.'],
  ['Sasa Travels', 'sasatravels.com', 'https://www.sasatravels.com', 'Travel & booking', 'Itineraries that bend space-time. Bookings at light speed.'],
  ['Yogikmela', 'yogikmala.com', 'https://www.yogikmala.com', 'Wellness', 'Ancient discipline deployed on modern rails. Breath meets bandwidth.'],
];

const TECH = [
  'Laravel',
  'Filament',
  'MySQL',
  'PostgreSQL',
  'Docker',
  'Linux',
  'Vue.js',
  'Tailwind CSS',
  'Git',
  'PHP',
  'REST',
  'Laravel Sail',
];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ============================================================
   Renderers
   ============================================================ */

function renderSkills() {
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;

  grid.innerHTML = SKILLS.map(([name, percent]) => {
    const lit = Math.round((percent / 100) * 12);
    const segments = Array.from(
      { length: 12 },
      (_, index) => `<i class="${index < lit ? 'f' : ''}"></i>`
    ).join('');

    return `
      <div class="skill">
        <div class="skill__top">
          <span class="skill__name">${name}</span>
          <span class="skill__pct">${percent}%</span>
        </div>
        <div class="meter" role="img" aria-label="${name}: ${percent} percent">${segments}</div>
      </div>`;
  }).join('');
}

function renderWork() {
  const grid = document.getElementById('workGrid');
  if (!grid) return;

  const cards = WORK.map(([title, domain, url, tag, description], index) => {
    const letter = title.replace(/[^a-z]/gi, '').charAt(0).toUpperCase() || 'R';
    const gx = 18 + ((index * 17) % 64);
    const gy = 22 + ((index * 23) % 58);
    const ox = (index * 7) % 32;
    const oy = (index * 11) % 32;
    const bx = 6 + ((index * 13) % 20);
    const by = 12 + ((index * 19) % 24);
    const bw = 24 + ((index * 7) % 12);
    const bh = 46 + ((index * 11) % 18);

    return `
      <article class="card" data-reveal>
        <div class="card__thumb" aria-hidden="true">
          <div class="thumb" data-letter="${letter}" style="--gx:${gx}%;--gy:${gy}%;--ox:${ox}px;--oy:${oy}px;--bx:${bx}%;--by:${by}%;--bw:${bw}%;--bh:${bh}%"></div>
        </div>
        <div class="card__body">
          <div class="card__top">
            <span class="card__idx">ARTIFACT_${String(index + 1).padStart(2, '0')}</span>
            <span class="card__live"><i></i>LIVE</span>
          </div>
          <h3 class="card__title">${title}</h3>
          <span class="card__tag">${tag}</span>
          <p class="card__desc">${description}</p>
          <a class="card__link" href="${url}" target="_blank" rel="noopener">${domain} <span aria-hidden="true">↗</span></a>
        </div>
      </article>`;
  }).join('');

  const cta = `
    <a class="card card--cta" href="#contact" data-reveal>
      <div class="card--cta__inner">
        <div class="card__top">
          <span class="card__idx">NEXT_ARTIFACT</span>
          <span class="card__live"><i></i>OPEN</span>
        </div>
        <h3 class="card__title">Your system could be next.</h3>
        <p class="card__desc">Have something that has to stay live? Bring the stack, the constraints, and the deadline.</p>
        <span class="card__link">Open a channel <span aria-hidden="true">→</span></span>
      </div>
    </a>`;

  grid.innerHTML = cards + cta;
}

function renderMarquee() {
  const track = document.getElementById('techMarquee');
  if (!track) return;

  const items = TECH.map((item) => `<span>${item}</span>`).join('');
  track.innerHTML = `${items}${items}`;
}

/* ============================================================
   Header and menu
   ============================================================ */

function initHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  let ticking = false;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
    ticking = false;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMenu() {
  const button = document.getElementById('menuBtn');
  const menu = document.getElementById('mobileMenu');
  if (!button || !menu) return;

  const close = () => {
    menu.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Open menu');
  };

  button.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
}

/* ============================================================
   Copy command
   ============================================================ */

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (error) {
    copied = false;
  }

  area.remove();
  return copied;
}

function initCopy() {
  const button = document.getElementById('copyCommand');
  const status = document.getElementById('copyStatus');
  if (!button) return;

  let timer = 0;

  button.addEventListener('click', async () => {
    const text = button.dataset.copy || '';
    const copied = await copyText(text).catch(() => false);

    button.classList.toggle('is-copied', copied);
    button.textContent = copied ? 'Copied' : 'Retry';

    if (status) {
      status.textContent = copied
        ? 'Command copied to clipboard.'
        : 'Copy failed. Select the command and copy it manually.';
    }

    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.classList.remove('is-copied');
      button.textContent = 'Copy';
      if (status) status.textContent = '';
    }, 1800);
  });
}

/* ============================================================
   Reveals
   ============================================================ */

function initReveals() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (targets.length === 0) return;

  if (reducedMotion.matches || typeof IntersectionObserver === 'undefined') {
    targets.forEach((target) => target.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((target) => observer.observe(target));
}

/* ============================================================
   QR reveal cards
   ============================================================ */

function initQrCards() {
  document.querySelectorAll('.qr-card').forEach((card) => {
    card.addEventListener('click', () => {
      const revealed = card.getAttribute('aria-pressed') === 'true';
      const next = !revealed;

      card.setAttribute('aria-pressed', String(next));
      const lock = card.querySelector('.qr-card__lock');
      if (lock) lock.textContent = next ? 'REVEALED' : 'HIDDEN · CLICK';
    });
  });
}

/* ============================================================
   Theme + pixel field
   ============================================================ */

function readAccent() {
  return (
    getComputedStyle(document.documentElement).getPropertyValue('--t-field-hover').trim() ||
    '#ff3b5c'
  );
}

let accent = readAccent();

function initThemeSystem() {
  initTheme();
  accent = readAccent();

  const canvas = document.getElementById('pixelField');
  if (canvas) createPixelField(canvas);

  const paletteLabel = document.getElementById('asciiPalette');
  const current = THEMES.find((item) => item.id === document.documentElement.dataset.theme);
  if (paletteLabel && current) paletteLabel.textContent = current.label;

  window.addEventListener('themechange', (event) => {
    accent = readAccent();

    if (paletteLabel) {
      const theme = THEMES.find((item) => item.id === event.detail);
      paletteLabel.textContent = theme ? theme.label : event.detail;
    }
  });
}

/* ============================================================
   ASCII terminal
   ============================================================ */

const WORDMARK_FAMILY = '"JetBrains Mono", "Courier New", monospace';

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
  } catch (error) {
    await engine.load(renderWordmark(text));
    return true;
  }
}

function initAscii() {
  const stage = document.getElementById('asciiStage');
  if (!stage) return;

  const engine = new AsciiEngine(stage, {
    fontSize: 15,
    fontWeight: 600,
    density: ' .:-=+*#%@',
    color: () => accent,
    background: null,
    fit: 'stretch',
    gamma: 1.05,
    morphSpeed: 8,
    pointerRadius: 120,
    pointerStrength: 0.9,
    ambient: true,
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

  window.asciiEngine = engine;
  boot();
}

/* ============================================================
   Boot
   ============================================================ */

function boot() {
  renderSkills();
  renderWork();
  renderMarquee();

  initHeader();
  initMenu();
  initCopy();
  initQrCards();
  initReveals();

  initThemeSystem();
  initAscii();

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}

boot();

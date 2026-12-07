/* ============================================================
   RAKTAPYAS // SYSTEM 06 — shared UI behavior
   Header state, mobile menu, copy command, QR reveal, reveals.
   ============================================================ */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function initHeader() {
  const header = document.getElementById('siteHeader');
  const menuButton = document.getElementById('menuBtn');
  const menu = document.getElementById('mobileMenu');

  if (header) {
    const sync = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
  }

  if (!menuButton || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  menuButton.addEventListener('click', () => {
    setOpen(!menu.classList.contains('is-open'));
  });

  menu.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      menuButton.focus();
    }
  });
}

/* Clipboard with a legacy fallback for non-secure contexts. */
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Fall through to execCommand. */
    }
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
  } catch {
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

function initQrCards() {
  document.querySelectorAll('.qr-card').forEach((card) => {
    card.addEventListener('click', () => {
      const next = card.getAttribute('aria-pressed') !== 'true';

      card.setAttribute('aria-pressed', String(next));
      card.setAttribute(
        'aria-label',
        `${next ? 'Hide' : 'Reveal'} ${card.dataset.label || 'QR code'}`
      );
      const lock = card.querySelector('.qr-card__lock');
      if (lock) lock.textContent = next ? 'REVEALED' : 'HIDDEN · CLICK';
    });
  });
}

function initYear() {
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}

function initCountUp() {
  const values = document.querySelectorAll('[data-count]');
  if (values.length === 0) return;

  const settle = (element) => {
    element.textContent = `${element.dataset.count}${element.dataset.suffix || ''}`;
  };

  if (reducedMotion.matches || typeof IntersectionObserver === 'undefined') {
    values.forEach(settle);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target;
        observer.unobserve(element);

        const target = Number(element.dataset.count) || 0;
        const suffix = element.dataset.suffix || '';
        const duration = 900;
        const start = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          element.textContent = `${Math.round(target * eased)}${suffix}`;

          if (progress < 1) window.requestAnimationFrame(tick);
        };

        window.requestAnimationFrame(tick);
      });
    },
    { threshold: 0.5 }
  );

  values.forEach((element) => observer.observe(element));
}

function initHudLevel() {
  const output = document.getElementById('hudLevel');
  if (!output) return;

  const sections = Array.from(document.querySelectorAll('main section[id]'));
  if (sections.length === 0) return;

  const levels = {
    top: '00',
    about: '01',
    work: '02',
    stack: '03',
    numbers: '04',
    themes: '05',
    effects: '06',
    chronicle: '07',
    contact: '08',
    resume: '09',
  };

  if (typeof IntersectionObserver === 'undefined') return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        output.textContent = `LV ${levels[entry.target.id] || '00'}`;
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

export function initUi() {
  initHeader();
  initCopy();
  initReveals();
  initQrCards();
  initYear();
  initCountUp();
  initHudLevel();

  document.documentElement.classList.add('reveals-ready');

  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => document.documentElement.classList.remove('no-transitions'));
    });
  });
}

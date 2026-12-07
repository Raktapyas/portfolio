/* ============================================================
   RAKTAPYAS // SYSTEM 06 — optional sound
   Web Audio blips, off by default, persisted in localStorage.
   The AudioContext is created only from a user gesture.
   ============================================================ */

const STORAGE_KEY = 'raktapyas-sound';

let context = null;
let enabled = false;
let button = null;

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writePreference(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value ? '1' : '0');
  } catch {
    /* Persisting is best-effort. */
  }
}

function ensureContext() {
  if (context) return context;

  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;

  context = new Ctor();
  return context;
}

function blip(frequency = 520, duration = 0.045, volume = 0.018, type = 'square') {
  if (!enabled) return;

  const audio = ensureContext();
  if (!audio) return;

  if (audio.state === 'suspended') audio.resume().catch(() => {});

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;

  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.01);
}

function syncButton() {
  if (!button) return;

  button.setAttribute('aria-pressed', String(enabled));
  button.setAttribute('aria-label', enabled ? 'Mute sound' : 'Enable sound');
  button.title = enabled ? 'Sound on' : 'Sound off';
}

export function setSoundEnabled(next) {
  enabled = Boolean(next);

  if (enabled) ensureContext();

  writePreference(enabled);
  syncButton();

  if (enabled) blip(880, 0.06, 0.02, 'square');
}

export function initAudio() {
  button = document.getElementById('soundToggle');
  enabled = readPreference();
  syncButton();

  if (!button) return;

  button.addEventListener('click', () => setSoundEnabled(!enabled));

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!enabled) return;
      if (
        event.target instanceof Element &&
        event.target.closest('a, button, [role="radio"], summary')
      ) {
        blip(300, 0.03, 0.012);
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'pointerover',
    (event) => {
      if (!enabled) return;
      if (event.target instanceof Element && event.target.closest('a.cartridge')) {
        blip(660, 0.02, 0.006, 'triangle');
      }
    },
    { passive: true }
  );

  window.addEventListener('themechange', () => blip(520, 0.04, 0.012));
}

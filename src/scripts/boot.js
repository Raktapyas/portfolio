/* ============================================================
   RAKTAPYAS // SYSTEM 06 — boot sequence
   The inline head script adds `is-booting` before first paint.
   This module ends the sequence on skip, any key, click, or
   a timer, and remembers the run for the rest of the session.
   ============================================================ */

const BOOTED_KEY = 'raktapyas-booted';
const BOOT_MS = 1500;

export function initBoot() {
  const root = document.documentElement;
  if (!root.classList.contains('is-booting')) return;

  const screen = document.getElementById('bootScreen');
  const skip = document.getElementById('bootSkip');
  let finished = false;

  const onKey = (event) => {
    if (event.key === 'Tab') return;
    finish();
  };

  const onPointer = () => finish();

  const finish = () => {
    if (finished) return;
    finished = true;

    root.classList.remove('is-booting');
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('pointerdown', onPointer, true);

    try {
      sessionStorage.setItem(BOOTED_KEY, '1');
    } catch {
      /* Session storage is best-effort. */
    }
  };

  document.addEventListener('keydown', onKey, true);
  document.addEventListener('pointerdown', onPointer, true);

  if (screen) screen.addEventListener('click', finish);
  if (skip) {
    skip.addEventListener('click', (event) => {
      event.stopPropagation();
      finish();
      skip.blur();
    });
  }

  window.setTimeout(finish, BOOT_MS);
}

/**
 * Four CRT palettes on one data-theme contract. IDs stay stable so the
 * localStorage value from the previous site keeps working.
 */
export const THEMES = Object.freeze([
  {
    id: 'crimson',
    label: 'Blood CRT',
    hint: 'Default · red phosphor',
    colors: ['#e01e37', '#13141c', '#1f2230', '#ff3b5c'],
  },
  {
    id: 'tokyo-night',
    label: 'Phosphor Green',
    hint: 'Terminal green on black',
    colors: ['#9ece6a', '#1a1b26', '#1f2230', '#bbdd97'],
  },
  {
    id: 'gruvbox',
    label: 'Amber CRT',
    hint: 'Warm amber phosphor',
    colors: ['#7daea3', '#282828', '#32302f', '#a4c6bf'],
  },
  {
    id: 'catppuccin',
    label: 'Ice CRT',
    hint: 'Cool blue phosphor',
    colors: ['#89b4fa', '#1e1e2e', '#282839', '#accafc'],
  },
]);

export const DEFAULT_THEME = 'crimson';

export function isValidTheme(id) {
  return THEMES.some((theme) => theme.id === id);
}

export function nextTheme(id) {
  const index = THEMES.findIndex((theme) => theme.id === id);
  return THEMES[(index + 1) % THEMES.length].id;
}

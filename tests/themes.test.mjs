import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, DEFAULT_THEME, isValidTheme, nextTheme } from '../src/lib/themes.js';

test('four CRT themes are defined', () => {
  assert.equal(THEMES.length, 4);
  assert.deepEqual(THEMES.map((t) => t.id), ['crimson', 'tokyo-night', 'gruvbox', 'catppuccin']);
});

test('isValidTheme rejects unknown ids', () => {
  assert.equal(isValidTheme('crimson'), true);
  assert.equal(isValidTheme('nope'), false);
});

test('nextTheme cycles and wraps', () => {
  assert.equal(nextTheme('crimson'), 'tokyo-night');
  assert.equal(nextTheme('catppuccin'), DEFAULT_THEME);
});

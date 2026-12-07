import test from 'node:test';
import assert from 'node:assert/strict';
import { assetUrl } from '../src/lib/paths.js';

test('assetUrl joins a project base and a path', () => {
  assert.equal(assetUrl('/portfolio', 'assets/hero.gif'), '/portfolio/assets/hero.gif');
});

test('assetUrl tolerates a trailing slash on base', () => {
  assert.equal(assetUrl('/portfolio/', '/assets/hero.gif'), '/portfolio/assets/hero.gif');
});

test('assetUrl works at the domain root', () => {
  assert.equal(assetUrl('', 'assets/hero.gif'), '/assets/hero.gif');
});

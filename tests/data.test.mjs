import test from 'node:test';
import assert from 'node:assert/strict';
import { WORK, SKILLS, TECH, STATS, TIMELINE, CONTACT } from '../src/data/site.js';

test('ten live projects are present with https URLs', () => {
  assert.equal(WORK.length, 10);
  for (const project of WORK) assert.match(project.url, /^https:\/\//);
});

test('skills are scored out of 100', () => {
  assert.equal(SKILLS.length, 10);
  for (const [, score] of SKILLS) assert.ok(score >= 0 && score <= 100);
});

test('supporting content is present', () => {
  assert.ok(TECH.length >= 10);
  assert.equal(STATS.length, 4);
  assert.equal(TIMELINE.length, 3);
  assert.equal(CONTACT.email, 'raktapyas@gmail.com');
});

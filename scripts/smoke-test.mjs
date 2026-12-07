import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'dist', 'index.html');

let html = '';
try {
  html = await readFile(htmlPath, 'utf8');
} catch {
  console.error(`FAIL  dist/index.html not found at ${htmlPath}`);
  process.exit(1);
}

const checks = [
  ['html declares the default theme', /data-theme="crimson"/.test(html)],
  ['site header renders', /id="siteHeader"/.test(html)],
  ['hero anchor renders', /id="top"/.test(html)],
  ['brand wordmark renders', /RAKTAPYAS/.test(html)],
  ['boot screen renders', /id="bootSkip"/.test(html)],
  ['scanline overlay renders', /class="crt"/.test(html)],
  ['sound toggle renders', /id="soundToggle"/.test(html)],
  [
    'four theme options render',
    ['crimson', 'tokyo-night', 'gruvbox', 'catppuccin'].every((id) =>
      html.includes(`data-theme-option="${id}"`)
    ),
  ],
  ['favicon uses the base path', /\/portfolio\/favicon\.svg/.test(html)],
  ['main landmark renders', /<main[^>]*id="main"/.test(html)],
  ['about level renders', /id="about"/.test(html)],
  [
    'four capability cards render',
    [
      'Backend architecture',
      'Admin consoles',
      'Runtime &amp; infrastructure',
      'Data &amp; interfaces',
    ].every((title) => html.includes(title)),
  ],
  ['availability status renders', /Open to work/.test(html)],
  ['hero preview uses the base path', /\/portfolio\/assets\/hero\.gif/.test(html)],
  ['copy command renders', /id="copyCommand"/.test(html)],
  ['hero CTA renders', /View artifacts/.test(html)],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failed += 1;
}

if (failed > 0) {
  console.error(`\n${failed} smoke check(s) failed`);
  process.exit(1);
}

console.log(`\nAll ${checks.length} smoke checks passed`);

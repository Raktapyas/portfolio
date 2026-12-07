import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORK, SKILLS, STATS, TECH } from '../src/data/site.js';
import { THEMES } from '../src/lib/themes.js';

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
  ['work level renders', /id="work"/.test(html)],
  ...WORK.flatMap((project) => [
    [`project ${project.title} renders`, html.includes(project.title)],
    [`project ${project.domain} renders`, html.includes(project.domain)],
    [`project ${project.url} renders`, html.includes(project.url)],
  ]),
  ['stack level renders', /id="stack"/.test(html)],
  ...SKILLS.map(([name, score]) => [
    `skill ${name} (${score}) renders`,
    html.includes(name) && html.includes(`data-score="${score}"`),
  ]),
  ['numbers level renders', /id="numbers"/.test(html)],
  ...STATS.map((stat) => [`stat ${stat.label} renders`, html.includes(stat.label)]),
  ['themes level renders', /id="themes"/.test(html)],
  ...THEMES.map((theme) => [`theme ${theme.label} renders`, html.includes(theme.label)]),
  ['tech marquee renders', TECH.every((item) => html.includes(item))],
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

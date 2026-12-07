import { readFile, access, readdir } from 'node:fs/promises';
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
  ['terminal level renders', /id="effects"/.test(html)],
  ['ascii stage renders', /id="asciiStage"/.test(html)],
  ['chronicle level renders', /id="chronicle"/.test(html)],
  [
    'timeline entries render',
    ['Megasoft', 'Triton International College', 'Greatwall International School'].every((item) =>
      html.includes(item)
    ),
  ],
  ['contact level renders', /id="contact"/.test(html)],
  ['dossier level renders', /id="resume"/.test(html)],
  ['WhatsApp QR uses the base path', /\/portfolio\/assets\/whatsapp-qr\.png/.test(html)],
  ['Discord QR uses the base path', /\/portfolio\/assets\/discord-qr\.png/.test(html)],
  ['email channel renders', /mailto:raktapyas@gmail\.com/.test(html)],
  ['live site link renders', /https:\/\/raktapyas\.github\.io\/portfolio/.test(html)],
  ['dossier summary renders', /Versatile backend &amp; full-stack developer/.test(html)],
  ['footer renders', /System 06|SYSTEM 06/.test(html)],
  ['footer year hook renders', /id="year"/.test(html)],
  ['cursor story canvas renders', /id="cursorStory"/.test(html)],
  ['lore readout renders', /id="loreReadout"/.test(html)],
  ['lore is attached to at least five levels', (html.match(/data-lore=/g) || []).length >= 5],
  ['sound toggle starts muted', /id="soundToggle"[^>]*aria-pressed="false"/.test(html)],
];

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
const anchorTargets = [...new Set([...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]))];

for (const target of anchorTargets) {
  checks.push([`anchor #${target} resolves`, ids.has(target)]);
}

const assetRefs = [
  ...new Set(
    [...html.matchAll(/(?:src|href)="(\/portfolio\/assets\/[^"]+)"/g)].map((match) => match[1])
  ),
];

const missingAssets = [];
for (const ref of assetRefs) {
  const relative = ref.replace(/^\/portfolio\//, '');
  try {
    await access(path.join(root, 'dist', relative));
  } catch {
    missingAssets.push(ref);
  }
}

checks.push([
  `all ${assetRefs.length} base-prefixed asset references exist on disk`,
  missingAssets.length === 0,
]);
checks.push([
  'no root-absolute asset path skips the base',
  !/(?:src|href)="\/(?!portfolio\/)/.test(html),
]);

const srcsetRefs = [...html.matchAll(/srcset="([^"]+)"/g)].flatMap((match) =>
  match[1]
    .split(',')
    .map((part) => part.trim().split(/\s+/)[0])
    .filter(Boolean)
);

checks.push([
  'no root-absolute srcset path skips the base',
  srcsetRefs.every((ref) => !ref.startsWith('/') || ref.startsWith('/portfolio/')),
]);

let cssFiles = [];
try {
  cssFiles = (await readdir(path.join(root, 'dist', 'assets'))).filter((file) =>
    file.endsWith('.css')
  );
} catch {
  cssFiles = [];
}

const unbasedCssFiles = [];
for (const file of cssFiles) {
  const css = await readFile(path.join(root, 'dist', 'assets', file), 'utf8');
  if (/url\(\s*['"]?\/(?!portfolio\/)/.test(css)) unbasedCssFiles.push(file);
}

checks.push([
  `no root-absolute CSS url() skips the base (${cssFiles.length} stylesheets)`,
  unbasedCssFiles.length === 0,
]);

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

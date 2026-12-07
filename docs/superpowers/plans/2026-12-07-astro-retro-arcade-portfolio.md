# RAKTAPYAS // SYSTEM 06 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the RAKTAPYAS portfolio as an Astro 7 retro arcade/CRT site with a cursor-driven story layer, reusing all current content and assets, deployed to `https://raktapyas.github.io/portfolio`.

**Architecture:** Static Astro 7 pages composed of focused `.astro` components. Content lives in plain JS data modules. Interactivity lives in small vanilla JS modules loaded as Astro client scripts. CSS is a global token sheet plus one global stylesheet; no Tailwind or UI framework. A canvas cursor-trail layer and the existing ASCII engine provide motion, both gated by `prefers-reduced-motion`.

**Tech Stack:** Astro 7, npm, Node 24, vanilla CSS, vanilla JS, `node:test`, GitHub Actions (`withastro/action@v6`).

**Spec:** `docs/superpowers/specs/2026-12-07-astro-retro-arcade-portfolio-design.md`

## Global Constraints

- Astro 7; npm; Node 24; static output only.
- No Tailwind, no React/Vue/Svelte, no animation library, no Three.js/Phaser.
- `astro.config.mjs`: `site: 'https://raktapyas.github.io'`, `base: '/portfolio'`.
- Every `public/` asset reference uses `import.meta.env.BASE_URL`; in-page anchors stay relative.
- Preserve all 10 projects, skills, stats, timeline, contact, QR images, dossier, GitHub, email.
- Reduced motion disables boot animation, cursor trail, tilt, glitch, count-up, marquee.
- Touch devices use tap-to-reveal; no hover-only content.
- Canvas DPR capped at 2; pause when hidden or offscreen.
- No autoplay audio; sound is opt-in and persisted.
- Responsive from 360px to 1440px with no horizontal scroll.
- Visible `:focus-visible` on every interactive element.

## Review Focus

- Refreshing/deep-linking `/portfolio/` must load every asset and anchor (base path correctness).
- A 360px phone must not overflow long project names, domains, HUD, or QR cards.
- Reduced-motion users must see all content with no animation and no hidden boot screen.
- Touch users must be able to reveal QR codes and project details without hover.
- The saved theme must apply before first paint (no flash of the wrong palette).
- The cursor canvas and ASCII canvas must not burn CPU when offscreen or on a hidden tab.
- Keyboard users must reach the theme radiogroup, sound toggle, boot skip, and every link.

---

### Task 1: Scaffold Astro, migrate legacy, add pure helpers

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore` (append), `src/lib/paths.js`, `src/lib/themes.js`, `tests/paths.test.mjs`, `tests/themes.test.mjs`
- Move: current `index.html`, `styles.css`, `themes.css`, `theme.js`, `site.js`, `pixel-field.js`, `ascii-engine.js`, `assets/` → `legacy/`
- Create: `public/assets/hero.gif`, `public/assets/whatsapp-qr.png`, `public/assets/discord-qr.png` (copies from `legacy/assets/`)

**Interfaces:**
- Produces: `assetUrl(base: string, path: string): string` in `src/lib/paths.js`.
- Produces: `THEMES: ReadonlyArray<{ id: string, label: string, hint: string, colors: string[] }>`, `DEFAULT_THEME = 'crimson'`, `isValidTheme(id: string): boolean`, `nextTheme(id: string): string` in `src/lib/themes.js`.

- [ ] **Step 1: Write the failing helper tests**

```js
// tests/paths.test.mjs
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
```

```js
// tests/themes.test.mjs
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL — `Cannot find module '../src/lib/paths.js'`.

- [ ] **Step 3: Scaffold Astro and implement the helpers**

Create `package.json` with `"type": "module"`, scripts `dev`, `build`, `preview`, `test`, `smoke`, `verify`, and dependencies `astro` (latest 7.x). Run `npm install`.

`astro.config.mjs`:

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://raktapyas.github.io',
  base: '/portfolio',
  build: { assets: 'assets' },
});
```

Implement `assetUrl` by trimming a trailing `/` from `base` and leading `/` from `path`, then joining with `/`; return `/` + path when `base` is empty.

Move legacy files into `legacy/` and copy the three assets into `public/assets/`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 6 tests.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json .gitignore src/lib tests legacy public/assets
git commit -m "chore: scaffold Astro and add path/theme helpers"
```

---

### Task 2: Port content data and CRT tokens

**Files:**
- Create: `src/data/site.js`, `src/styles/tokens.css`, `tests/data.test.mjs`
- Modify: `src/lib/themes.js` (labels/hints retuned to CRT)
- Reference: `legacy/site.js`, `legacy/themes.css`

**Interfaces:**
- Consumes: `THEMES`, `isValidTheme`, `nextTheme` from Task 1.
- Produces: `WORK: Array<{ title, domain, url, tag, description }>`, `SKILLS: Array<[string, number]>`, `TECH: string[]`, `STATS: Array<{ value, label }>`, `TIMELINE: Array<{ title, time, body: string[] }>`, `CONTACT` object.
- Produces: `--t-*` token contract in `src/styles/tokens.css` and semantic aliases.

- [ ] **Step 1: Write the failing data test**

```js
// tests/data.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORK, SKILLS, TECH, STATS, TIMELINE } from '../src/data/site.js';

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
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — `Cannot find module '../src/data/site.js'`.

- [ ] **Step 3: Implement the data and tokens**

Port `WORK`, `SKILLS`, `TECH` verbatim from `legacy/site.js` into named exports. Add `STATS` (`6+ Years in production`, `10 Live systems shipped`, `4 Core platforms`, `1 Focus: systems that stay live`) and `TIMELINE` from `legacy/index.html`.

Copy the four `--t-*` token blocks from `legacy/themes.css` into `src/styles/tokens.css`, retune each palette to its CRT character (crimson, green, amber, ice), and keep the semantic aliases.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`
Expected: PASS, 9 tests.

- [ ] **Step 5: Commit**

```bash
git add src/data src/styles/tokens.css src/lib/themes.js tests/data.test.mjs
git commit -m "feat: port portfolio data and CRT theme tokens"
```

---

### Task 3: Build the shell — layout, HUD, boot screen, scanlines, global CSS

**Files:**
- Create: `src/layouts/BaseLayout.astro`, `src/components/Hud.astro`, `src/components/BootScreen.astro`, `src/components/Scanlines.astro`, `src/styles/global.css`, `src/pages/index.astro`
- Create: `src/scripts/theme.js`, `src/scripts/boot.js`

**Interfaces:**
- Consumes: `THEMES`, `isValidTheme`, `nextTheme`, `DEFAULT_THEME` from Tasks 1–2; `assetUrl` from Task 1.
- Produces: `initTheme(): void`, `getTheme(): string`, `applyTheme(id: string, options?: { animate?: boolean }): void`, `cycleTheme(): void` in `src/scripts/theme.js`.
- Produces: `initBoot(): void` in `src/scripts/boot.js`.

- [ ] **Step 1: Build the failing smoke check**

Create `scripts/smoke-test.mjs` that reads `dist/index.html` and asserts: it exists; it contains `data-theme="crimson"`, `id="top"`, `id="work"`, `id="contact"`, `RAKTAPYAS`, and `assets/whatsapp-qr.png` with the `/portfolio/` prefix.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run build && npm run smoke`
Expected: FAIL — no `dist/index.html`.

- [ ] **Step 3: Implement the shell**

`BaseLayout.astro` owns `<html lang="en" data-theme="crimson">`, the inline pre-paint theme bootstrap, meta, fonts, `tokens.css`, `global.css`, `Hud`, `BootScreen`, `Scanlines`, a `<slot />`, and the footer. It imports `initTheme` and `initBoot` as client scripts.

`Hud.astro` renders the brand, level counter, theme radiogroup (four swatches), sound toggle button, GitHub link, and `HIRE ME` → `#contact`.

`BootScreen.astro` renders a full-screen CRT boot panel with `PRESS START`, a skip button, and `aria-hidden` decoration; it is removed after the animation or on any key/click.

`Scanlines.astro` renders fixed `aria-hidden` overlay divs for scanlines, vignette, and noise.

`src/pages/index.astro` composes the shell and placeholders for the level sections.

`src/scripts/theme.js` ports `legacy/theme.js` behavior: read/write `raktapyas-theme`, apply `data-theme`, update `theme-color`, dispatch `themechange`, bind swatches, arrow keys, and `T`.

`src/scripts/boot.js` adds `is-booting` to the document, removes it after 1.4s or on skip, and writes `raktapyas-booted` to `sessionStorage` so it only runs once per session.

- [ ] **Step 4: Run build and smoke to verify they pass**

Run: `npm run build && npm run smoke`
Expected: PASS — `dist/index.html` exists and contains the shell markers.

- [ ] **Step 5: Commit**

```bash
git add src/layouts src/components/Hud.astro src/components/BootScreen.astro src/components/Scanlines.astro src/pages src/styles/global.css src/scripts/theme.js src/scripts/boot.js scripts/smoke-test.mjs
git commit -m "feat: add CRT shell, HUD, boot screen, and theme controller"
```

---

### Task 4: Hero and About levels

**Files:**
- Create: `src/components/Hero.astro`, `src/components/About.astro`, `src/components/SectionHead.astro`, `src/components/FeatureCard.astro`
- Modify: `src/pages/index.astro`, `src/styles/global.css`, `scripts/smoke-test.mjs`

**Interfaces:**
- Consumes: `assetUrl` (Task 1), `WORK`/`STATS` only if needed (Task 2).
- Produces: section markup for `#top` and `#about`; `SectionHead.astro` props `{ index: string, eyebrow: string, title: string, lede: string }`.

- [ ] **Step 1: Extend the smoke check**

Add assertions: `id="about"`; the four capability titles (`Backend architecture`, `Admin consoles`, `Runtime & infrastructure`, `Data & interfaces`); `Open to work`; `mailto:raktapyas@gmail.com`; `hero.gif` path with `/portfolio/`.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run build && npm run smoke`
Expected: FAIL — missing `#about` content.

- [ ] **Step 3: Implement Hero and About**

Hero: mono kicker `BASUDEV DHAKAL · RAKTAPYAS · NEPAL · UTC+5:45`, `h1` with `stay live` accent, subcopy, two CTAs (`View artifacts` → `#work`, `Open a channel` → `#contact`), the `npx raktapyas` copy command, stack meta, and a scroll cue. Use `hero.gif` as an optional CRT preview.

About: `SectionHead` (`01 / About`, `What I do`), four `FeatureCard`s with the existing copy and pixel icons, and the open-to-work status bar.

- [ ] **Step 4: Run build and smoke to verify they pass**

Run: `npm run build && npm run smoke`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/Hero.astro src/components/About.astro src/components/SectionHead.astro src/components/FeatureCard.astro src/pages/index.astro src/styles/global.css scripts/smoke-test.mjs
git commit -m "feat: add hero and about levels"
```

---

### Task 5: Work level — project cartridges

**Files:**
- Create: `src/components/Work.astro`, `src/components/WorkCard.astro`
- Modify: `src/pages/index.astro`, `src/styles/global.css`, `scripts/smoke-test.mjs`

**Interfaces:**
- Consumes: `WORK` from Task 2.
- Produces: `#work` grid with one `article.cartridge` per project and a trailing CTA card.

- [ ] **Step 1: Extend the smoke check**

Add assertions for all 10 project titles, all 10 domains, and all 10 `https://` URLs.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run build && npm run smoke`
Expected: FAIL — project titles missing.

- [ ] **Step 3: Implement Work**

Render `SectionHead` (`02 / Selected work`, `Deployed artifacts`), then `WORK.map` into `WorkCard`. Each card shows `ARTIFACT_01`, `LIVE`, title, tag, description, and a `target="_blank" rel="noopener"` domain link. Add a CSS pixel thumbnail driven by per-card custom properties (monogram, grid, accent block, offsets) and a trailing `NEXT_ARTIFACT` CTA.

- [ ] **Step 4: Run build and smoke to verify they pass**

Run: `npm run build && npm run smoke`
Expected: PASS, all 10 projects present.

- [ ] **Step 5: Commit**

```bash
git add src/components/Work.astro src/components/WorkCard.astro src/pages/index.astro src/styles/global.css scripts/smoke-test.mjs
git commit -m "feat: add project cartridge gallery"
```

---

### Task 6: Stack, Numbers, and Themes levels

**Files:**
- Create: `src/components/Stack.astro`, `src/components/Numbers.astro`, `src/components/Themes.astro`, `src/components/SkillMeter.astro`
- Modify: `src/pages/index.astro`, `src/styles/global.css`, `scripts/smoke-test.mjs`

**Interfaces:**
- Consumes: `SKILLS`, `TECH`, `STATS` (Task 2); `THEMES` (Task 2); theme controller (Task 3).
- Produces: `#stack`, `#numbers`, `#themes` markup.

- [ ] **Step 1: Extend the smoke check**

Add assertions: `id="stack"`, `id="numbers"`, `id="themes"`; each skill name; each stat value; four theme labels.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run build && npm run smoke`
Expected: FAIL.

- [ ] **Step 3: Implement the three levels**

Stack: skill meters as 12 segments with `aria-label` on the meter, a core-stack note, and a CSS marquee of `TECH` (paused under reduced motion).

Numbers: four stat blocks with `data-count` values for optional count-up.

Themes: four large `role="radio"` cards using `data-theme-option`, with preview swatches and labels. They reuse the HUD controller.

- [ ] **Step 4: Run build and smoke to verify they pass**

Run: `npm run build && npm run smoke`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/Stack.astro src/components/Numbers.astro src/components/Themes.astro src/components/SkillMeter.astro src/pages/index.astro src/styles/global.css scripts/smoke-test.mjs
git commit -m "feat: add stack, score, and theme levels"
```

---

### Task 7: Terminal and Chronicle levels

**Files:**
- Create: `src/components/Terminal.astro`, `src/components/Chronicle.astro`
- Create: `src/scripts/ascii.js` (port of the ASCII boot logic from `legacy/site.js`)
- Move: `legacy/ascii-engine.js` → `src/scripts/ascii-engine.js`
- Modify: `src/pages/index.astro`, `src/styles/global.css`, `scripts/smoke-test.mjs`

**Interfaces:**
- Consumes: `assetUrl` (Task 1), theme accent via `getComputedStyle`.
- Produces: `initAscii(): void` in `src/scripts/ascii.js`; `#effects` and `#chronicle` markup.

- [ ] **Step 1: Extend the smoke check**

Add assertions: `id="effects"`, `id="chronicle"`, `asciiStage`, `Megasoft`, `Triton International College`, `Greatwall International School`.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run build && npm run smoke`
Expected: FAIL.

- [ ] **Step 3: Implement Terminal and Chronicle**

Terminal: a CRT-framed panel with a title bar, `<canvas id="asciiStage" class="ascii-canvas" data-src="">`, and meta text. `src/scripts/ascii.js` instantiates `AsciiEngine` with the current accent color, uses the wordmark fallback, starts/stops with an `IntersectionObserver`, and rebuilds the wordmark on resize.

Chronicle: the three timeline entries with a progress rail; each item reveals on scroll.

- [ ] **Step 4: Run build and smoke to verify they pass**

Run: `npm run build && npm run smoke`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/Terminal.astro src/components/Chronicle.astro src/scripts/ascii.js src/scripts/ascii-engine.js src/pages/index.astro src/styles/global.css scripts/smoke-test.mjs
git commit -m "feat: add ASCII terminal and chronicle levels"
```

---

### Task 8: Contact, Dossier, and Footer

**Files:**
- Create: `src/components/Contact.astro`, `src/components/Dossier.astro`, `src/components/Footer.astro`
- Modify: `src/pages/index.astro`, `src/styles/global.css`, `scripts/smoke-test.mjs`

**Interfaces:**
- Consumes: `assetUrl` (Task 1); `CONTACT` data (Task 2).
- Produces: `#contact`, `#resume`, footer markup.

- [ ] **Step 1: Extend the smoke check**

Add assertions: `id="contact"`, `id="resume"`, `whatsapp-qr.png`, `discord-qr.png`, `raktapyas@gmail.com`, `raktapyas.github.io/portfolio`, and the dossier summary text.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run build && npm run smoke`
Expected: FAIL.

- [ ] **Step 3: Implement Contact, Dossier, Footer**

Contact: `SectionHead` (`08 / Contact`, `Open a channel`), two QR reveal buttons using `assetUrl`, the contact panel (`Email`, `Location`, `Status`, `Focus`), and three action buttons.

Dossier: a `<details>` block with the existing CV rows.

Footer: brand, footer links, availability status, copyright, and a `SYSTEM 06` note.

- [ ] **Step 4: Run build and smoke to verify they pass**

Run: `npm run build && npm run smoke`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/Contact.astro src/components/Dossier.astro src/components/Footer.astro src/pages/index.astro src/styles/global.css scripts/smoke-test.mjs
git commit -m "feat: add contact, dossier, and footer"
```

---

### Task 9: Cursor story, motion, sound, and UI scripts

**Files:**
- Create: `src/components/CursorStory.astro`, `src/scripts/cursor-story.js`, `src/scripts/ui.js`, `src/scripts/audio.js`
- Modify: `src/layouts/BaseLayout.astro`, `src/styles/global.css`

**Interfaces:**
- Consumes: `THEMES`/`getTheme` (Tasks 1–3); section lore from `data-lore` attributes in the markup.
- Produces: `initCursorStory(): void`, `initUi(): void`, `initAudio(): void`.

- [ ] **Step 1: Add a behavior check to the smoke test**

Assert that the built HTML contains `data-lore` on at least five sections, the `cursorStory` canvas, the `soundToggle` button, and `aria-pressed="false"` on it.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run build && npm run smoke`
Expected: FAIL.

- [ ] **Step 3: Implement the interaction layer**

`CursorStory.astro` renders `<canvas id="cursorStory" aria-hidden="true">` and a small `#loreReadout` live region.

`cursor-story.js`: track pointer, draw a fading phosphor trail on the canvas, spawn ripples on click, detect `[data-lore]` under the pointer and type the lore line into the readout, and add a `is-hovering` class to cartridges for tilt/glitch. Use DPR ≤ 2, `requestAnimationFrame`, and stop on `visibilitychange`/offscreen. If `matchMedia('(prefers-reduced-motion: reduce)')` or `(pointer: coarse)`, do nothing beyond a static crosshair.

`ui.js`: header scroll state, mobile menu, copy command, QR reveal, scroll reveals, count-up, marquee pause, and year.

`audio.js`: lazy `AudioContext`, short square-wave blip on click/hover, muted by default, `raktapyas-sound` persistence, and the HUD toggle wiring.

- [ ] **Step 4: Run build and smoke to verify they pass**

Run: `npm run build && npm run smoke`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/CursorStory.astro src/scripts/cursor-story.js src/scripts/ui.js src/scripts/audio.js src/layouts/BaseLayout.astro src/styles/global.css scripts/smoke-test.mjs
git commit -m "feat: add cursor story, reveals, and optional sound"
```

---

### Task 10: GitHub Pages deploy, README, and final QA

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`
- Modify: `.gitignore`
- Verify: `dist/` build, base path, smoke test

**Interfaces:**
- Consumes: the full site from Tasks 1–9.
- Produces: a Pages workflow and a README with local/dev/deploy instructions.

- [ ] **Step 1: Add the deploy workflow**

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: withastro/action@v6
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

- [ ] **Step 2: Write the README**

Cover: what the site is, the retro arcade concept, local commands (`npm install`, `npm run dev`, `npm run build`, `npm run verify`), the four themes and `T` shortcut, the reduced-motion/touch behavior, the GitHub Pages setup (Settings → Pages → Source: GitHub Actions), and the `legacy/` rollback folder.

- [ ] **Step 3: Run the full verification**

Run: `npm run verify`
Expected: unit tests pass; `astro build` succeeds; smoke test passes.

- [ ] **Step 4: Serve the built site under the base path and check it**

Run: `npx serve dist` (or `python3 -m http.server 4173 -d dist`) and open the page. Confirm assets, QR images, theme switch, boot skip, cursor trail, ASCII canvas, and mobile layout at 360px. Confirm no console errors.

- [ ] **Step 5: Commit**

```bash
git add .github/workflows/deploy.yml README.md .gitignore
git commit -m "chore: add GitHub Pages deploy and project docs"
```

---

## Self-Review

**Spec coverage:** Every spec section maps to a task: concept/levels → Tasks 3–8; themes → Tasks 2–3; cursor story → Task 9; motion → Tasks 3, 6, 7, 9; sound → Task 9; accessibility/performance → Tasks 3, 9, 10; deployment/migration → Tasks 1, 10; content → Tasks 2, 4–8.

**Step scan:** Each step names one action and one check. UI tasks use build + smoke assertions as the test cycle; helper/data tasks use `node:test`.

**Type consistency:** `assetUrl(base, path)` and the `THEMES`/`isValidTheme`/`nextTheme` signatures are defined in Task 1 and consumed unchanged. `initTheme`, `initBoot`, `initAscii`, `initCursorStory`, `initUi`, `initAudio` are named once and used once.

**Review Focus coverage:** Base path → Tasks 1, 3, 10; 360px → Tasks 5, 6, 8, 10; reduced motion → Tasks 3, 6, 7, 9; touch → Task 9; theme pre-paint → Task 3; canvas idle → Tasks 7, 9; keyboard → Tasks 3, 8, 9.

**Proportion:** The plan is longer than the spec because it decomposes ten sections and a migration; code blocks are limited to tests, config, and the workflow, not component bodies.

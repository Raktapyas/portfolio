# Omarchy-Inspired Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Raktapyas portfolio as a static, zero-dependency site in omarchy.org's design language, with a live four-theme switcher and an interactive full-viewport pixel field.

**Architecture:** Replace the single inline-styled page with semantic HTML, a shared CSS token layer, four theme blocks, and small focused ES modules. The canvas engine and theme controller communicate through CSS variables and a `themechange` event. No build step.

**Tech Stack:** HTML5, CSS custom properties, vanilla ES modules, Canvas 2D, IntersectionObserver, View Transitions API with fallback.

**Spec:** `docs/superpowers/specs/2026-12-06-omarchy-portfolio-redesign-design.md`

## Global Constraints

- No package.json, bundler, framework, or runtime dependency.
- Four themes only: `crimson`, `tokyo-night`, `gruvbox`, `catppuccin`.
- Theme persistence key: `raktapyas-theme`.
- Default theme: `crimson`.
- Canvas DPR cap: 2.
- All existing content, links, and QR assets preserved.
- Reduced motion must disable animation and view transitions.
- Command box value: `npx raktapyas`.
- No copying of omarchy brand assets or source code.

## Review Focus

- Theme switch must recolor every surface, not only the hero.
- Canvas colors must follow the theme without a reload.
- Pointer hover and click must work without blocking links or buttons.
- Mobile layout must not overflow horizontally at 360px.
- Reduced motion must not leave the canvas blank or the page mid-transition.

---

## File Structure

- `index.html` — page markup and early theme bootstrap.
- `styles.css` — reset, tokens consumption, layout, sections, responsive rules.
- `themes.css` — four theme token blocks and semantic aliases.
- `theme.js` — apply/cycle/persist themes and update switcher state.
- `pixel-field.js` — hero canvas engine.
- `site.js` — header, mobile menu, reveals, copy, ASCII integration, year.
- `ascii-engine.js` — unchanged public API; color is supplied as a function.

---

### Task 1: Theme tokens and base styles

**Files:**
- Create: `themes.css`
- Create: `styles.css`

**Interfaces:**
- Produces: `[data-theme="crimson|tokyo-night|gruvbox|catppuccin"]` blocks defining `--t-*` and semantic aliases used by all later tasks.

- [ ] **Step 1: Write `themes.css`**
  Define the four theme blocks with the palettes from the spec. Include `color-scheme: dark` and the semantic alias block in `:root`.
- [ ] **Step 2: Write `styles.css` base layer**
  Include reset, body typography, focus-visible, selection, scrollbar, `.btn`, `.section`, `.eyebrow`, cards, grid helpers, and reduced-motion rules.
- [ ] **Step 3: Verify CSS parses**
  Run: `node -e "const fs=require('fs');for(const f of ['themes.css','styles.css'])fs.readFileSync(f,'utf8')"`.
  Expected: no error.

### Task 2: Page markup

**Files:**
- Modify: `index.html` (full rewrite)

**Interfaces:**
- Consumes: classes from `styles.css`.
- Produces: DOM hooks `#pixelField`, `#themeSwitcher`, `[data-theme-option]`, `#skillsGrid`, `#workGrid`, `#asciiStage`, `#fxPanel`, `#copyCommand`, `#year`, `#menuBtn`, `#mobileMenu`.

- [ ] **Step 1: Write the head**
  Title, description, theme-color, favicon, Google Fonts preconnect and Geist/JetBrains Mono stylesheet, `themes.css`, `styles.css`, and the early theme bootstrap script.
- [ ] **Step 2: Write the header and hero**
  Fixed header with brand, nav, theme switcher, GitHub link, Hire me, mobile menu button. Hero with canvas, kicker, `h1`, tagline, CTAs, command box, scroll cue.
- [ ] **Step 3: Write the content sections**
  About, Work, Stack, Numbers, Themes, Live rendering, Chronicle, Contact, Dossier, Footer. Keep all existing text and links.
- [ ] **Step 4: Add module scripts**
  `<script type="module" src="./site.js"></script>` and the ASCII module inside `site.js`.
- [ ] **Step 5: Verify markup references**
  Run: `node -e "const h=require('fs').readFileSync('index.html','utf8'); for (const id of ['pixelField','themeSwitcher','skillsGrid','workGrid','asciiStage','copyCommand','year']) if (!h.includes('id=\"'+id+'\"')) throw new Error(id)"`.
  Expected: no error.

### Task 3: Theme controller

**Files:**
- Create: `theme.js`

**Interfaces:**
- Produces: `applyTheme(id: string, options?: { animate?: boolean }): void`, `cycleTheme(): void`, `getTheme(): string`, `THEMES: ReadonlyArray<{id,label}>`, and the `themechange` event with `detail: string`.
- Consumes: `[data-theme-option]` buttons and `#themeSwitcher`.

- [ ] **Step 1: Implement theme list and persistence**
  Read `localStorage['raktapyas-theme']`, validate against the list, default `crimson`.
- [ ] **Step 2: Implement `applyTheme`**
  Set `document.documentElement.dataset.theme`, update `meta[name=theme-color]` to the computed `--t-bg`, update all `[data-theme-option]` `aria-checked`, persist, dispatch `themechange`. Use `document.startViewTransition` when available and not reduced motion.
- [ ] **Step 3: Implement `T` cycle and switcher clicks**
  Ignore key events from inputs/textareas/contenteditable or with modifiers. Bind click handlers.
- [ ] **Step 4: Verify with Node syntax check**
  Run: `node --check theme.js`.
  Expected: no output.

### Task 4: Pixel field

**Files:**
- Create: `pixel-field.js`

**Interfaces:**
- Produces: `createPixelField(canvas: HTMLCanvasElement): { destroy(): void }`.
- Consumes: `themechange` event and CSS variables `--t-field-bg`, `--t-field-dim`, `--t-field-mid`, `--t-field-lit`, `--t-field-hover`, `--t-field-crest`.

- [ ] **Step 1: Implement grid, resize, and noise**
  DPR cap 2, cell size ~16px, value noise with a seeded PRNG. Rebuild on resize.
- [ ] **Step 2: Implement the wordmark mask**
  Define a 5x7 bitmap for RAKTAPYAS. Sample it into a centered rectangle in the grid.
- [ ] **Step 3: Implement pointer and ripple interaction**
  Window pointer move over the hero, click ripple array, radial falloff, ignore interactive targets.
- [ ] **Step 4: Implement theme color interpolation**
  Parse CSS colors through a 1x1 canvas. Interpolate RGB over ~400ms on `themechange`.
- [ ] **Step 5: Implement lifecycle**
  Pause on `document.hidden` and when hero is off-screen. Static draw under reduced motion.
- [ ] **Step 6: Verify with Node syntax check**
  Run: `node --check pixel-field.js`.
  Expected: no output.

### Task 5: Site behaviors

**Files:**
- Create: `site.js`
- Modify: `ascii-engine.js` only if needed (the color function API already exists)

**Interfaces:**
- Consumes: `theme.js`, `pixel-field.js`, `ascii-engine.js`.
- Produces: initialized header, menu, reveals, copy button, skill/work rendering, ASCII engine.

- [ ] **Step 1: Render skills and work cards from the existing data arrays**
  Preserve all ten projects and ten skills.
- [ ] **Step 2: Implement header scroll state and mobile menu**
  Toggle `.is-scrolled`, `.is-open`, `aria-expanded`; close on Escape and link click.
- [ ] **Step 3: Implement copy button**
  Clipboard API with textarea fallback; set `.is-copied`, announce via `aria-live`, reset after 1.6s.
- [ ] **Step 4: Implement scroll reveals**
  IntersectionObserver adds `.is-visible`; reduced motion reveals immediately.
- [ ] **Step 5: Implement ASCII engine boot**
  Import `AsciiEngine`, create the wordmark source, start/stop with IntersectionObserver, and update the color function on `themechange`.
- [ ] **Step 6: Verify with Node syntax check**
  Run: `node --check site.js`.
  Expected: no output.

### Task 6: Visual and interaction verification

**Files:**
- Modify: any file as needed based on findings.

- [ ] **Step 1: Start a local server**
  Run: `python3 -m http.server 4173`.
  Expected: server listening on 4173.
- [ ] **Step 2: Check HTTP responses**
  Run: `curl -s -o /dev/null -w "%{http_code}" http://localhost:4173/` and the same for `styles.css`, `themes.css`, `theme.js`, `pixel-field.js`, `site.js`, `ascii-engine.js`.
  Expected: `200` for each.
- [ ] **Step 3: Check for console errors and layout**
  Open `http://localhost:4173/` in a browser. Verify theme switching, canvas hover/click, copy button, mobile menu, ASCII demo, no horizontal scroll at 360px, reduced motion.
- [ ] **Step 4: Commit**
  `git add index.html styles.css themes.css theme.js pixel-field.js site.js ascii-engine.js docs/`
  `git commit -m "feat: rebuild portfolio in omarchy-inspired design"`

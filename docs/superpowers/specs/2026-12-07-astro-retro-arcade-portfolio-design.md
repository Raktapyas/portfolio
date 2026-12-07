# RAKTAPYAS // SYSTEM 06 — Astro Retro Arcade Portfolio

**Date:** 2026-12-07
**Status:** Approved direction
**Owner:** Basudev Dhakal (RAKTAPYAS)

## Intent

Rebuild the current static portfolio as an Astro 7 site with a retro arcade / CRT
visual language and a cursor-driven story layer, reusing the existing content,
assets, theme system, ASCII engine, and pixel-field ideas. The result must deploy
to `https://raktapyas.github.io/portfolio` with the same URL.

## Why

The current site is a polished omarchy-style landing page. The goal is a portfolio
that feels like a playable retro game: memorable, interactive, and still credible
to a hiring manager. It should stand out among Astro portfolio themes by combining
a strong visual system with real interaction, not just a reskin.

## Goals

- Astro 7 project with static output and zero UI framework.
- Retro CRT/arcade shell: boot screen, scanlines, pixel type, HUD, level framing.
- Cursor story: custom pixel crosshair, phosphor trail, hidden lore lines, ripples,
  card tilt/glitch on hover.
- Keep every piece of real content: 10 live projects, skills, stats, timeline,
  contact channels, QR assets, dossier, GitHub, email, live URL.
- Keep the four-theme system and `T` shortcut, retuned as CRT palettes.
- Reuse the existing ASCII engine as the live terminal level.
- Responsive 360px–1440px, keyboard accessible, reduced-motion safe, touch friendly.
- Deploy via GitHub Actions to the existing GitHub Pages project URL.

## Non-goals

- A literal playable game with levels, enemies, or physics.
- Three.js, Phaser, or any 3D/game engine.
- A backend, CMS, database, or server runtime.
- Inventing projects, testimonials, metrics, or fake screenshots.
- Copying another theme's brand assets or source.

## Anti-goals

- A retro skin that only changes colors and adds a blinking cursor.
- Cursor effects that hurt scroll performance or break on touch.
- A build that only works at `/` and 404s at `/portfolio/`.
- Losing the existing project links, email, QR images, or dossier.
- Autoplay audio.

## Constraints

- Static output; Astro 7; npm; Node 24.
- GitHub Pages project path: `site: https://raktapyas.github.io`, `base: '/portfolio'`.
- Assets referenced through `import.meta.env.BASE_URL`.
- No Tailwind, no UI framework, no animation library.
- Canvas DPR capped at 2; pause offscreen/hidden; reduced-motion static fallback.
- Existing assets preserved: `hero.gif`, `whatsapp-qr.png`, `discord-qr.png`.

## Approaches considered

1. **In-place retro reskin.** Keep plain HTML/CSS/JS, add the game shell. Fast, but
   the user asked for Astro and it would not scale as components.
2. **Astro arcade rebuild.** Migrate to Astro 7, componentize content, build the CRT
   shell and cursor story, keep all assets, deploy with the official action. Chosen.
3. **Astro + 3D game.** Add Three.js/Phaser. Highest spectacle, highest risk,
   heaviest mobile cost, and unnecessary for a portfolio.

## Chosen design

### Concept

`RAKTAPYAS // SYSTEM 06` — a playable CRT portfolio. The page is framed as a game
cartridge: boot sequence, player HUD, nine levels, and a continue screen. The
cursor is the player's pointer and leaves a phosphor trail that reveals short
"lore" lines about the work.

### Level map

| Level | Section | Content |
| --- | --- | --- |
| Boot | `#top` | CRT power-on, `PRESS START`, skip/auto-skip |
| 01 | `#about` | Player profile, four capability cards, open-to-work status |
| 02 | `#work` | Ten project cartridges + "next artifact" CTA |
| 03 | `#stack` | Skill XP bars + tech marquee |
| 04 | `#numbers` | Score stats |
| 05 | `#themes` | Four CRT palettes |
| 06 | `#effects` | ASCII engine terminal |
| 07 | `#chronicle` | Career/education save path |
| 08 | `#contact` | `CONTINUE?` QR reveal channels + contact panel |
| 09 | `#resume` | Collapsible dossier/manual |
| HUD | fixed | Brand, level counter, theme palette, sound, GitHub, `HIRE ME` |

### Visual system

- Background: near-black CRT with a faint phosphor grid and vignette.
- Accent: crimson default; themes provide the phosphor color.
- Type: `JetBrains Mono` for UI/labels, `Geist` for long prose. Zero radius,
  1px borders, pixel-corner details.
- Overlays: scanlines, subtle flicker, chromatic edge, noise. All CSS, all
  disabled under reduced motion.
- Cards: 1px borders, surface fills, pixel-art CSS thumbnails per project,
  monogram + offset blocks, hover tilt and glitch.
- Buttons: bracketed `[ CONTINUE ]` style, pixel focus rings.

### Themes

Keep the four IDs for localStorage continuity, retune them as CRT palettes:

| ID | Label | Character |
| --- | --- | --- |
| `crimson` | Blood CRT | Default; red phosphor |
| `tokyo-night` | Phosphor Green | Terminal green |
| `gruvbox` | Amber CRT | Warm amber |
| `catppuccin` | Ice CRT | Cool blue |

Each theme defines the same `--t-*` contract as today. The canvas cursor and ASCII
engine read the active theme.

### Cursor story

- Custom pixel crosshair follows the pointer.
- A fading phosphor trail is drawn on a fixed canvas behind content.
- Short "lore" lines appear in a small HUD readout as the pointer crosses each
  level; each line is a real, useful fact (stack, project, availability).
- Hovering a project cartridge tilts it toward the pointer and briefly glitches
  the title.
- Clicking spawns a pixel ripple and a soft blip (if sound is enabled).
- Touch devices skip the trail and use tap-to-reveal on cartridges and QR cards.
- Reduced motion: static crosshair, no trail, no tilt, no glitch.

### Motion

- Boot sequence: CRT line expands, wordmark types, then the page fades in.
- Scroll reveals via `IntersectionObserver`; stagger by index.
- Hero wordmark: ASCII engine or CSS pixel type; ambient glitch rare.
- Work grid: hover lift, scanline sweep.
- Timeline: progress line fills as it enters view.
- Stats: count-up once, respecting reduced motion.
- All motion uses transform/opacity; no layout thrash.

### Sound

Optional Web Audio blips for click/hover/start. Muted by default. A HUD toggle
persists the choice in `localStorage`. Never autoplay.

### Accessibility

- Skip link, landmarks, logical headings, visible focus.
- Theme radiogroup with arrow-key support, `T` shortcut.
- Sound toggle with `aria-pressed`.
- Canvas layers are `aria-hidden`; all meaning is in text.
- Boot screen can be skipped with any key/click and auto-skips.
- Reduced motion disables trail, tilt, glitch, count-up, marquee, and boot anim.

### Performance

- Static HTML from Astro; one small CSS bundle; small JS modules.
- Cursor canvas: DPR ≤ 2, requestAnimationFrame, pause when hidden/offscreen.
- ASCII engine: existing visibility observer and DPR cap.
- No web fonts beyond the current Geist + JetBrains Mono pair; `display=swap`.

## Technical architecture

```
astro.config.mjs
package.json
tsconfig.json
.github/workflows/deploy.yml
public/
  assets/hero.gif
  assets/whatsapp-qr.png
  assets/discord-qr.png
  favicon.svg
src/
  layouts/BaseLayout.astro
  pages/index.astro
  components/
    BootScreen.astro
    Hud.astro
    Hero.astro
    SectionHead.astro
    About.astro
    Work.astro
    WorkCard.astro
    Stack.astro
    Numbers.astro
    Themes.astro
    Terminal.astro
    Chronicle.astro
    Contact.astro
    Dossier.astro
    Footer.astro
    CursorStory.astro
    Scanlines.astro
  data/site.ts
  scripts/
    theme.ts
    cursor-story.ts
    ascii.ts
    ui.ts
    audio.ts
    boot.ts
  styles/
    tokens.css
    global.css
legacy/   (current files, for rollback)
```

### Astro config

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://raktapyas.github.io',
  base: '/portfolio',
  build: { assets: 'assets' },
});
```

All `public/` references use `import.meta.env.BASE_URL`; in-page anchors stay
relative (`#work`); external links stay absolute.

### Deployment

Use the official Astro GitHub Pages action (`withastro/action@v6`,
`actions/deploy-pages@v5`) with `permissions: pages: write, id-token: write`.
The repository's Pages source must be set to **GitHub Actions** once. The URL
stays `https://raktapyas.github.io/portfolio`.

Fallback if Actions is unavailable: build with `outDir: 'docs'` and publish from
`/docs` on `main`.

## Migration

- Move current `index.html`, `styles.css`, `themes.css`, `theme.js`, `site.js`,
  `pixel-field.js`, `ascii-engine.js`, and `assets/` into `legacy/`.
- Copy `assets/*` into `public/assets/`.
- Port data from `site.js` into `src/data/site.ts` verbatim (projects, skills, tech).
- Port theme tokens into `src/styles/tokens.css` and retune to CRT.
- Port `ascii-engine.js` into `src/scripts/ascii-engine.ts` (or import as JS).
- Keep `theme.js` behavior, rewritten as `src/scripts/theme.ts`.

## Acceptance criteria

- `npm run build` succeeds and `dist/index.html` exists.
- Built site works at `/portfolio/` (assets and links resolve, no 404s).
- All ten project links, email, QR images, timeline, and dossier are present.
- Theme switch recolors the whole page, cursor trail, and ASCII engine; persists.
- Cursor trail, lore lines, ripples, card tilt, and boot skip work on desktop.
- Touch and reduced-motion modes are usable and static where required.
- No console errors; Lighthouse performance/accessibility ≥ 95 on desktop.
- GitHub Pages workflow is present and documented.

## Left to the builder

- Exact pixel-art thumbnail patterns per project.
- Lore line copy per level.
- CRT overlay intensity and flicker timing.
- Boot sequence timing and skip affordance.
- Final spacing, breakpoints, and hover easing.

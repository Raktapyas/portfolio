# RAKTAPYAS // SYSTEM 06

Retro CRT/arcade portfolio for **Basudev Dhakal (RAKTAPYAS)** — full-stack and
backend developer. Nine levels, one cartridge: boot screen, player HUD, project
cartridges, ASCII terminal, cursor lore, and four phosphor palettes.

**Live:** https://raktapyas.github.io/portfolio

## Stack

- **Astro 7** with static output (`site: https://raktapyas.github.io`, `base: /portfolio`)
- **Vanilla CSS** with a `--t-*` token contract and hand-written layout
- **Vanilla JS** modules for theme control, boot, cursor story, ASCII, audio, and UI
- **Node 24** and npm; tests use the built-in `node:test` runner
- No Tailwind, UI framework, animation library, or 3D/game engine

## Commands

```bash
npm install       # install Astro and lockfile deps
npm run dev       # dev server at http://localhost:4321/portfolio
npm run build     # static build into dist/
npm run preview   # serve the built site under /portfolio
npm test          # unit tests for helpers and content data
npm run smoke     # assert the built HTML has all sections, links, and assets
npm run verify    # test + build + smoke
```

`npm run smoke` requires a successful `npm run build` first; `npm run verify`
runs both in order.

## Themes

Four palettes keep the previous localStorage IDs:

| ID | Label | Character |
| --- | --- | --- |
| `crimson` | Blood CRT | Default; red phosphor |
| `tokyo-night` | Phosphor Green | Terminal green |
| `gruvbox` | Amber CRT | Warm amber |
| `catppuccin` | Ice CRT | Cool blue |

Pick a swatch in the HUD or a card in **Level 05**, or press <kbd>T</kbd> to
cycle. The choice persists in `localStorage` and applies before first paint.

## Motion, sound, and input

- Boot screen auto-skips after 1.5s, on any key, or on click; once per session.
- Cursor trail, lore readout, click ripples, and card tilt run only on fine
  pointers without `prefers-reduced-motion`.
- Reduced motion disables boot animation, trail, tilt, glitch, count-up, and the
  marquee, and reveals all content immediately.
- Touch devices get tap-to-reveal QR codes; no hover-only content.
- Sound is **off by default**, opt-in from the HUD speaker button, and persisted.
  The `AudioContext` is only created from that user gesture.

## Deploying

The site deploys with the official Astro GitHub Pages action
(`withastro/action@v6` + `actions/deploy-pages@v5`) from
`.github/workflows/deploy.yml`. A `verify` job runs `npm run verify` first, so
failing unit tests, builds, or smoke checks block the Pages upload.

One-time repository setup:

1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or run the workflow manually).

The URL stays `https://raktapyas.github.io/portfolio`. No `.nojekyll` is needed
with artifact-based Pages deployment.

## Structure

```
astro.config.mjs          site + /portfolio base
src/layouts/BaseLayout    document shell, pre-paint theme/boot bootstrap
src/pages/index.astro     composes the levels
src/components/           one component per level plus HUD/boot/scanlines
src/data/site.js          projects, skills, tech, stats, timeline, contact
src/lib/                  assetUrl() and theme metadata/helpers
src/scripts/              theme, boot, ui, ascii, cursor story, audio
src/styles/               CRT tokens + global layout
public/assets/            hero.gif, WhatsApp and Discord QR images
legacy/                   pre-Astro HTML/CSS/JS kept for rollback
tests/                    node:test unit tests
```

All `public/` references go through `assetUrl(import.meta.env.BASE_URL, path)`
so the site works at `/portfolio/` as well as at a domain root. In-page anchors
stay relative (`#work`); external links stay absolute.

## Content updates

Edit `src/data/site.js` for projects, skills, stats, timeline, and contact
details. Project cards render from `WORK`; the smoke test asserts every title,
domain, and URL survives the build.

## Rollback

The previous zero-build site is preserved in `legacy/` (including
`legacy/assets/`). To roll back temporarily, restore those files to the repo
root and revert the Pages source to the branch-folder option. Git history also
contains the pre-Astro state.

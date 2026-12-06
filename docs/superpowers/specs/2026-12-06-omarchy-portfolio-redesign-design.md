# Raktapyas Portfolio — Omarchy-Inspired Redesign

**Date:** 2026-12-06
**Status:** Approved
**Owner:** Basudev Dhakal (RAKTAPYAS)

## Intent

Rebuild the existing single-page portfolio in the visual and interaction language of
omarchy.org: sharp zero-radius surfaces, Geist + JetBrains Mono, alternating dark
section grounds, a full-viewport interactive pixel field, a live theme switcher, and
pixel-level attention to borders and motion.

The content stays Raktapyas. The design system, structure, and interaction quality
come from omarchy's landing page.

## Why

The current site is a dark terminal portfolio. The new design should feel like a
polished, opinionated product landing page while keeping the developer's real work,
links, and personality. It should be memorable without becoming a clone of another
brand.

## Goals

- Full-viewport hero with an interactive canvas pixel field: hover glow, click
  ripples, drifting ambient field, and a RAKTAPYAS wordmark mask.
- Fixed utility bar with brand, section navigation, and a visible live theme switcher.
- Four themes: dark crimson (default), Tokyo Night, Gruvbox, Catppuccin.
- Theme changes recolor the whole UI and canvas smoothly, persist across reloads, and
  can be cycled with the `T` key.
- Restyle every existing portfolio section in omarchy's design language.
- Keep all existing content, project links, contact details, QR assets, ASCII demo,
  and static deployment.
- Responsive from 360px to 1440px, keyboard accessible, reduced-motion friendly.
- Zero dependencies, zero build step, no framework.

## Non-goals

- Copying omarchy's brand assets, wordmark, images, videos, or source code.
- Recreating omarchy's non-applicable sections (plugins, agents, gaming, Windows,
  patrons, meetups, community).
- Adding a backend, CMS, framework, or build pipeline.
- New project screenshots or external image assets.

## Anti-goals

- A literal 1:1 clone that invents fake content.
- A theme switcher that only changes the hero.
- A canvas effect that tanks performance or ignores reduced motion.
- Regressing existing links, contact details, or the ASCII demo.

## Constraints

- Static HTML/CSS/JS; no package.json or bundler.
- Existing assets and content preserved.
- Modern evergreen browsers; graceful fallback when View Transitions are unavailable.
- Canvas DPR capped at 2; pause when the tab is hidden or the hero is off-screen.

## Approaches considered

1. **Hero + theme system only.** Smallest change, but does not satisfy "remake whole".
2. **Literal omarchy section clone.** Visually close, but requires invented sections
   and assets that do not belong to a portfolio.
3. **Restyle all existing portfolio sections in omarchy's design language.** Chosen.
   Keeps real content, delivers the full visual and interaction language, and avoids
   fake sections.

## Chosen design

### Design tokens

All colors are CSS variables in `themes.css`. Each theme defines the same `--t-*`
contract:

`bg-deep`, `bg`, `surface`, `surface-2`, `border-subtle`, `border-strong`, `text`,
`text-secondary`, `text-muted`, `brand`, `brand-soft`, `brand-ink`, `selection`,
`field-bg`, `field-dim`, `field-mid`, `field-lit`, `field-hover`, `field-crest`.

Semantic aliases (`--bg`, `--surface`, `--text`, `--brand`, `--field-*`) point at the
active theme so layout CSS never hardcodes a palette.

### Typography and shape

- `Geist` variable sans for headings and body; `JetBrains Mono` for metadata, labels,
  commands, and navigation accents.
- Zero border radius. 1px borders. Alternating section grounds.
- Max content width 72rem; 48rem measure for prose.

### Page structure

| Section | Content |
| --- | --- |
| Hero `#top` | Pixel field, mono metadata, headline, tagline, CTAs, command box, scroll cue |
| About `#about` | Four capability cards + open-to-work status |
| Work `#work` | Ten project cards with CSS-generated pixel thumbnails |
| Stack `#stack` | Skill meters + tech marquee |
| Numbers `#numbers` | Experience and delivery stats |
| Themes `#themes` | Four live theme cards |
| Live rendering `#effects` | ASCII engine terminal |
| Chronicle `#chronicle` | Career and education timeline |
| Contact `#contact` | QR reveal cards + contact panel |
| Dossier `#resume` | Collapsible CV |
| Footer | Brand, links, theme note, copyright |

### Theme system

- `theme.js` owns the list of themes, applies `data-theme` to `<html>`, persists to
  `localStorage` under `raktapyas-theme`, updates `<meta name="theme-color">`, and
  dispatches a `themechange` event with the theme id.
- A tiny inline bootstrap in `<head>` applies the saved theme before first paint to
  avoid a flash.
- The header switcher is a visible four-swatch radiogroup. The Themes section uses
  larger cards. Both call the same controller.
- `T` cycles themes unless the user is typing or using a modifier key.
- View Transitions are used when available; otherwise the theme changes immediately
  and CSS color transitions handle the visual blend.

### Pixel field

- `pixel-field.js` renders a fixed full-viewport canvas behind the hero.
- A deterministic value-noise field drifts slowly. A RAKTAPYAS bitmap mask is sampled
  into the grid. Pointer hover adds a radial glow. Clicks add expanding ripples.
- Colors are read from the active theme's `--t-field-*` variables. On `themechange`,
  the engine interpolates from the current RGB values to the new ones over ~400ms.
- DPR is capped at 2. The loop pauses when the document is hidden and when the hero is
  off-screen. Reduced motion draws a static field and disables ripples/animation.

### Section styling

- Section headers use a mono eyebrow, large tight sans heading, and a muted lede.
- Cards use 1px borders, surface backgrounds, zero radius, and a subtle hover lift.
- Project thumbnails are pure CSS: grid lines, a large monogram, an accent block, and
  per-card offsets. They inherit the active theme with no JS.
- The ASCII engine receives a color function so its glyphs follow the active theme.
- The contact QR reveal behavior is preserved.
- Scroll reveals use IntersectionObserver and are disabled under reduced motion.

### Files

| File | Responsibility |
| --- | --- |
| `index.html` | Semantic markup and early theme bootstrap |
| `styles.css` | Reset, layout, typography, sections, responsive, reduced motion |
| `themes.css` | Four `[data-theme]` token sets and semantic aliases |
| `theme.js` | Theme controller, switcher state, persistence, `T` shortcut |
| `pixel-field.js` | Hero canvas engine |
| `site.js` | Header, mobile menu, reveals, copy button, ASCII integration, year |
| `ascii-engine.js` | Existing engine; consume the live theme color |

### Accessibility

- Skip link, landmarks, logical heading order.
- Theme radiogroup with `aria-checked` and keyboard support.
- Copy button announces success through an `aria-live` region.
- Visible `:focus-visible` outlines on every interactive element.
- Canvas is `aria-hidden`; the hero headline carries the page's `h1`.
- Reduced motion disables animation, marquee movement, and view transitions.

## Decisions made

- Restyle all portfolio sections; do not invent omarchy's non-applicable sections.
- Use generated CSS pixel thumbnails rather than screenshots.
- Keep the ASCII engine and remove the old text-effect tabs to reduce risk.
- Default theme is dark crimson.
- Command box displays `npx raktapyas`.
- No new dependencies.

## Left to the builder

- Exact wordmark bitmap proportions and field cell size.
- Color-stop mapping for field intensity.
- Fine-grained spacing and responsive breakpoints.
- Thumbnail offsets and monogram treatment.
- Any additional keyboard shortcuts beyond `T`.

## Acceptance criteria

- Theme switch recolors the entire page and canvas smoothly and survives reload.
- Hover and click interactions work across the hero canvas.
- All existing links, project names, email, QR assets, and timeline entries remain.
- Responsive from 360px to 1440px with no horizontal scroll.
- Keyboard accessible with visible focus states.
- Reduced-motion mode renders a static field and disables transitions.
- No console errors; the site works when served as static files.

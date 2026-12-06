<img src="assets/hero.gif" alt="RAKTAPYAS — animated terminal text effect" width="860">

**Basudev Dhakal (RAKTAPYAS) — full-stack & backend developer building Laravel, Filament, Docker, MySQL/PostgreSQL and Vue.js systems that stay live.**

## The site

A static, zero-dependency portfolio built in the visual language of
[omarchy.org](https://omarchy.org): sharp zero-radius surfaces, Geist + JetBrains
Mono, alternating dark section grounds, an interactive full-viewport pixel field,
and a live four-theme switcher.

- **Themes:** Dark Crimson (default), Tokyo Night, Gruvbox, Catppuccin.
  Switch from the header, the Themes section, or press <kbd>T</kbd>.
- **Pixel field:** drifting noise, a RAKTAPYAS bitmap mask, pointer glow, and
  click ripples. Pauses off-screen and respects reduced motion.
- **Live rendering:** the existing ASCII engine, now themed and running the
  RAKTAPYAS wordmark.
- **Content:** all ten deployed projects, skills, timeline, contact channels,
  QR assets, and the full dossier are preserved.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Markup and early theme bootstrap |
| `styles.css` | Reset, layout, sections, responsive rules |
| `themes.css` | Four `[data-theme]` token sets |
| `theme.js` | Theme controller, persistence, `T` shortcut |
| `pixel-field.js` | Hero canvas engine |
| `site.js` | Data rendering, menu, reveals, copy, ASCII boot |
| `ascii-engine.js` | Reusable image-to-ASCII renderer |

## Run locally

No build step. Serve the folder with any static server:

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173/>.

Deployed at <https://raktapyas.github.io/portfolio>.

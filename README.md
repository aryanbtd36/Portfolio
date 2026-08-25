# Aryan Mishra — Portfolio

A component-based, dependency-free HTML/CSS/JS build. No bundler needed —
open `index.html` directly, or serve the folder with any static server.

## Structure

```
index.html              Shell + mount points, loads everything in order
css/
  variables.css          Design tokens (colors, type, spacing, motion)
  base.css                Reset, global type, shared .btn styles
  header.css               Header, hamburger, mobile nav panel
  hero.css                    Name/bio/CTA column + hero grid
  idcard.css                    The ID badge (signature element)
  ticker.css                      Infinite scroll stack banner
  responsive.css                    Contact/footer + cross-cutting breakpoints
js/
  config.js               ALL editable content lives here — start here
  main.js                 Mounts every component on DOMContentLoaded
  components/
    header.js              Nav + mobile menu render + toggle logic
    hero.js                  Hero copy, mounts idcard into its stage
    idcard.js                  Badge markup + pointer-tilt interaction
    ticker.js                    Doubled-track render for seamless loop
assets/
  icons/                 arrow.svg (unused, kept for a future CTA), clip.svg
  images/                portrait.png, vit-seal.png
```

## Editing content

Open `js/config.js`. Name, registration number, ticker stack, bio copy,
nav links, and the contact email are all in one `SITE_CONFIG` object —
nothing else in the codebase needs to change for a copy update. The
`hero.eyebrow`, `hero.tag`, and `hero.primaryCta` fields are currently
unused (see below) but left in place in case they come back.

## Current layout (as of the latest revision)

- Header logo is an empty placeholder slot (`.header__logo-slot`) — no
  wordmark renders there by design; drop branding markup into
  `header.js` when ready.
- Hero no longer renders the `// DATA SCIENCE & AI RESEARCHER` eyebrow,
  the red `CODE WITH CHARACTER` tag, or an `EXPLORE MODELS` button.
- The name is a solid light-silver fill in a heavy condensed display
  face (Anton), not the earlier hollow/outlined treatment.
- The bio card under the name uses a glassmorphism treatment
  (`backdrop-filter: blur`) and monospace body text.
- The ID badge is now a two-layer object: `.idcard-frame` (a brushed
  metal badge holder, built entirely from CSS gradients — no image
  asset) wraps `.idcard` (the printed card). The lanyard strap runs
  from the top of the hero section (right under the sticky header) down
  to the frame's punch-hole, so it reads as hanging from the page
  chrome, not floating in the content column.
- The ticker is rendered *inside* the hero component (see the end of
  `hero.js`) and absolutely positioned behind the badge
  (`.hero__ticker-mount` in `css/ticker.css`, `z-index: 1` vs. the
  badge/copy's `z-index: 2`), tilted -3.5deg. On screens ≤980px it
  drops out of absolute positioning and flows normally below the bio
  card — see the media query at the bottom of `ticker.css`.
- The hero is locked to `min-height: calc(100vh - header height)` on
  desktop (`≥981px`) so the ticker and the badge never push the
  "Have a dataset problem…" section into the first fold.

## Notes for continuing in Antigravity

- Components are plain functions (`renderHeader`, `renderHero`, etc.) that
  take a mount element and write markup into it — no build step required.
  If you migrate to React/Vue, each `render*` function maps 1:1 to a
  component; `config.js`'s `SITE_CONFIG` maps to a single import.
- The ID card's tilt interaction lives in `js/components/idcard.js`
  (`initTilt`); it reads/writes the `--tilt-x` / `--tilt-y` CSS custom
  properties on `.idcard-frame`. The idle pendulum sway animates a
  separate `--sway` custom property (registered via `@property` at the
  top of `css/idcard.css` so it interpolates smoothly) — the two compose
  in the same `transform` rather than fighting each other.
- The ticker's seamless loop depends on the item list being rendered
  **twice** in `ticker.js` — see the comment at the top of that file
  before changing the animation. Because the ticker now mounts inside
  `hero.js` rather than `main.js`, `main.js` only calls `renderHero()`.
- `assets/images/vit-seal.png` is a transparent-background crop of the
  institute's actual crest (from the user-provided logo file), used
  here for a personal portfolio accurately representing the user's own
  real ID card — swap it out if you don't have rights to reuse it in
  another context.
- `prefers-reduced-motion` is respected for the ticker scroll, the card
  tilt, and all transition durations (tokens zero out in
  `css/variables.css`).

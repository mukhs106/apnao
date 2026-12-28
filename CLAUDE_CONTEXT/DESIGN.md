# Apnao — design language

Genre: Data app with cultural warmth.
World: the kitchen of someone who left home but brought their recipes with them.
Voice: knowledgeable older sibling who cooks. Specific, direct, never clinical.

This covers the marketing site. The demo has its own colours: see `design/direction.md`.

## Colour palette (Match Struck — derived from the ingredient illustrations)

| Role | Hex | From | Used for |
|---|---|---|---|
| Background | `#FAFAF8` | Chosen | Page, how it works, form field |
| Text | `#0F0E0C` | Chosen | All text on light and coloured surfaces, including buttons |
| Primary | `#F16541` | Tomato skin | Buttons, selected tile border and its 6% tint |
| Accent | `#EDB151` | Paneer, shaded side | Hero background (lit from pale `#FAD98F` to `#F08C4E`), `+7 g` badges |
| Waitlist surface | `#E38FB9` | Onion, light rings | Waitlist section only (lit from `#F6C3DA` to `#D9679A`) |
| Warm near-white | `#FFF8F2` | Chosen | Swap section, featured swaps |
| Tile | `#FFFAF5` | Chosen | Swap tiles, with a `#DCCBB8` border |
| Muted text | `#66625C` | Chosen | Labels, tradeoff lines |
| Footer | `#1A1208` | Chosen | Footer only, with `#FBF3E4` text |

**One dark section only: the footer.** Do not add more.

Text on primary, accent and pink is always near-black, never white.

## Typography
- ALL headlines and display: Clash Grotesk, medium or semibold (500, 600). Never bold, never Clash Display
- Body, subheadings, labels: Switzer. Button labels: Clash Grotesk semibold
- Data numbers: Clash Grotesk semibold. 36px in the swap tiles, 28–34px on small phones so three fit side by side

## Spacing
- Sections: 80px top and bottom on desktop, 56px on mobile
- Every section's content starts at the same left margin: 80px on desktop, 24px on mobile
- Section edges are clean: no gradient fades

## Illustrations
- Style: flat graphic, top-down or straight-on view, clean shapes
- Texture: film even grain at 10% (keep it within 8–12%). Fine, uniform, never heavier at the edges
- Never: 3D airbrushed render, gradients inside shapes, drop shadows
- Exception: the thali keeps the light steel shading it was approved with
- Colours match the palette: warm reds, pinks, greens, cream, gold
- `npm run illustrations` draws them all. The strength of their grain is `GRAIN` in `scripts/make-illustrations.mjs`
- All are placeholders until the hand-drawn versions are ready

## Where grain goes
- Illustrations, the hero, the waitlist, the glow under how it works, and the swap tiles
- Not on white or near-white sections, other cards or text
- It is one file, `public/images/grain.svg`: even noise at 12% at most, laid over a soft gradient. Never a vignette, never coarse

- Ingredient drawings (tomato, onion, tofu) belong to swaps and ingredients. The app's home screen uses category line drawings: 1.5px, primary colour, placeholders for now

## Images
- Recipe cards: macro photography, photo bleeds to card edges, no white mat
- Text directly on photo with contrast
- Food photos must look home-cooked — not studio lit, not restaurant-plated

Inspiration: Indian matchboxes, TCM Medicine app, Dippa food app.

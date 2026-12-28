# Apnao — design language

Genre: Data app with cultural warmth.
World: the kitchen of someone who left home but brought their recipes with them.
Voice: knowledgeable older sibling who cooks. Specific, direct, never clinical.

This covers the marketing site. The demo has its own colours, in `design/direction.md`.

## Colour palette (sampled from the illustrations)

| Role | Hex | Sampled from | Used for |
|---|---|---|---|
| Background | `#FAFAF8` | Chosen, not sampled | Page, how it works, form field |
| Text | `#0F0E0C` | Chosen, not sampled | All text on light and coloured surfaces, including buttons |
| Primary | `#F16541` | Tomato skin | Buttons, selected tile border and tint |
| Accent | `#EDB151` | Paneer, shaded side | Hero background, `+7 g` badges |
| Section surface | `#E38FB9` | Onion, light rings | Waitlist section only |
| Dark section | `#1A1208` | Chosen, not sampled | Swap section, footer |
| Text on dark | `#FBF3E4` | Chosen, not sampled | Swap section, footer |

The two most common colours in each drawing:

| Drawing | First | Second |
|---|---|---|
| Tomato | `#F16541` | `#E7593B` |
| Onion | `#A82F72` | `#E38FB9` |
| Leaf | `#72BC5C` | `#5DA94A` |
| Paneer | `#FEFDF6` | `#F5D28B` |
| Tofu | `#F4A851` | `#FEFDF6` |

- The onion's most common colour is a dark magenta. The waitlist uses its second, the light pink, so black text stays easy to read.
- Paneer's two most common colours are near-white and pale cream. The accent is its most common strong yellow.
- Text on primary, accent and pink is always near-black, never white.

These replace the earlier Match Struck values (`#8E1014` tiger red, `#F5C500` match yellow).

## Typography
- Headlines/display: Clash Display, bold weight
- Body/subheadings: Switzer
- Numbers (data): Clash Display. 32–40px in the swap tiles, always shown as a comparison, never one giant number alone

## Spacing
- Sections: 112px top and bottom on desktop, 64px on mobile (never under 80px and 56px)
- Every section's content starts at the same left margin
- Section edges are clean: no gradient fades between them

## Illustrations
- Style: cut-paper ingredient drawings with film even grain: the same fine grain over the whole drawing, never heavier at the edges, no blur
- Leaf, onion and thali are drawn by `npm run illustrations`. The tomato is still the demo's drawing, with its older, softer shading
- All are placeholders until the hand-drawn versions are ready
- Line illustrations: thin single-colour lines only, for small UI elements (icons, dividers)
- Never: flat bold fills, multicolour line work, illustrated scenes
- The hero background is the onion, enlarged and blurred with film grain on top (`npm run fields`). It is the only blurred background on the site

## Images
- Recipe/ingredient cards: macro photography, photo bleeds to card edges
- Card frame: 3px solid primary (`#F16541`), 10px corner radius
- Text directly on photo with contrast

Inspiration: Indian matchboxes (colour confidence, card frame system), TCM Medicine app (completeness, intentionality), Dippa (bold photography, signature shape).

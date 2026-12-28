# Apnao design direction

The app demo (`demo/styles.css`) is built to this. The website now follows `CLAUDE_CONTEXT/DESIGN.md`, so where this file mentions the website, that one wins. Screens in `built/` show the app as it is and the website before that change. `round-1/` and `round-2/` are earlier boards, and `round-3/` holds the grain tests.

## Idea

The recipe you grew up with, as it was handed to you, with your change on top and what that change does right beside it.

**Dishes are photographed. Ingredients are cut.** The photo is the original. A cut-paper ingredient is what you added.

## Balance

The page should feel relaxed first, playful second.

- One photo, one colour field, one short line per view.
- One field per app screen, beside white. On the website, a photo or a white half breaks up the coloured sections.
- Leave generous empty space around every shape and number.
- If a view needs more text, move it down the page or onto its own screen.

## Colour

| Name | Hex | Use |
|---|---|---|
| Paper | `#FFFFFF` | Page background |
| Black | `#111111` | All text, buttons, selected states, the phone's body |
| Cream | `#FFF0D2` | The original: "As it is" and unchanged cooking steps |
| Haldi | `#FFC64F` | Paneer, and anything golden. Website hero |
| Steel | `#AED8F3` | Tofu, milk, yogurt and rice. Profile and waitlist |
| Pyaaz | `#F7ABC9` | Onion. Welcome, and behind the phone on the website |
| Palak | `#D3E88F` | Leaves and peas |
| Tamatar | `#F99B7C` | Tomato and meat. Never a button, never a warning |

Secondary text is `#6B6B6B`, on white only. Control backgrounds are `#F1F1F1`. No dark green and no strong red.

## Fields: colour comes from the ingredient

A field is a coloured background. Each is **one flat colour with one ingredient melting into it**: the drawing, blown up, blurred, then sprayed into grain. An onion leaves soft pink rings, a leaf leaves its veins.

- One ingredient per field. Never two glows from different corners.
- The ingredient enters from one edge or corner. The rest stays flat, and that is where the headline goes.
- In a recipe, the field follows your swap: paneer is yellow, tofu blue, palak green. The recipe as written is always flat cream.
- A cut drawing never sits on a blur of its own colour, or it disappears.
- The grain is "spray": every pixel is taken from a random point nearby, so edges break into loose grains and flat areas stay clean. Film, brushed and mottled grain were tried and dropped (`round-3/grain-tests.png`).
- `npm run fields` makes them all from the drawings. Run it after replacing a drawing, and the backgrounds follow. The recipe for each is in `scripts/make-fields.mjs`.

## Clarity

- A phone always has a solid black body, and sits on white or plain grey. Its screen never blends into what is behind it.
- Buttons over a photo move onto a white bar once the photo has scrolled away.
- Neighbouring areas never share a colour.

## Ingredients

- Straight, slightly wrong scissor cuts. No outlines.
- Two to four flat colours, plus grain shading.
- An added ingredient overlaps the edge of the photo.
- Pale ingredients (rice, paneer, tofu) sit on a photo or a colour. Where they must sit on white, they get a firmer edge (`.cut--pale`).
- The current drawings are placeholders for the founder's own drawings.

## Type

- Clash Grotesk 600 for headings and numbers. Switzer 400 and 500 for everything else. Both from Fontshare.
- The swap number is the largest thing on its screen: about 112px in the app, 300px on desktop.
- Hindi is written in Roman letters ("Aaj kya banega?"). No Devanagari.

## Shape

- Photos and colour fields have square corners and meet edge to edge.
- Buttons, inputs and choices are full pills, 54 to 74px tall. Nothing is skewed.
- One main action per view.

## Meaning

- In a recipe, colour marks your change. The original stays cream, and is never shown as the worse choice.
- Always show the cost with the gain: extra time and any allergen it adds.
- Protein and time figures come from the demo's engine and are labelled as estimates.

## Not doing

- Skewed buttons, borders on every card, or fact tables in the first view.
- Three equal feature cards.
- Pattern used as wallpaper.
- More than one thing shouting on a screen.

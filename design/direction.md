# Apnao design direction

Approved boards and screens are in `round-2/`. `round-1/` is kept for history only. Nothing here is built yet: the live site still follows `src/design-language.md`, which this replaces when the redesign is built.

## Idea

The recipe you grew up with, as it was handed to you, with your change on top and what that change does right beside it.

**Dishes are photographed. Ingredients are cut.** The photo is the original. A cut-paper ingredient is what you added.

## Balance

The page should feel relaxed first, playful second.

- One photo, one colour field, one short line per view.
- At most one colour field in an app view, apart from the small ingredient tiles.
- Leave generous empty space around every shape and number.
- If a view needs more text, move it down the page or onto its own screen.

## Colour

| Name | Hex | Use |
|---|---|---|
| Paper | `#FFFFFF` | Page background |
| Black | `#111111` | All text, buttons and selected states |
| Haldi | `#FFC24B` | Your change, when it's paneer |
| Steel | `#A9D5F2` | Your change, when it's tofu. Waitlist |
| Cream | `#FFF0D2` | The original: "As it is", unchanged cooking steps |
| Pyaaz | `#F6A5C6` | Welcome, prompts, sprayed colour |
| Tamatar | `#F47C5D` | Sprayed colour only. Never a button, never a warning |
| Palak | `#8CCB72` | Sprayed colour, small tiles |

Secondary text is `#6B6B6B`, on white only. Control backgrounds are `#F1F1F1`. No dark green and no strong red.

## Grain

Colour looks airbrushed: solid in the middle, breaking into loose grains at the edge.

- A field is one flat colour with one or two soft sprays entering from opposite corners.
- Small tiles get one spray.
- Ingredients are shaded with the same grain. No printed dots.
- To build it: blur a shape, add fine noise to its transparency, then raise the contrast. Export fields as images for production, because live filters are slow on phones.

## Ingredients

- Straight, slightly wrong scissor cuts. No outlines.
- Two to four flat colours, plus grain shading.
- An added ingredient overlaps the edge of the photo.
- Pale ingredients (paneer, tofu) need a photo or a colour behind them, never plain white alone.
- The shapes in the boards are placeholders for the founder's own drawings.

## Type

- Clash Display 600 for headings and numbers. Switzer 400 and 500 for everything else. Both from Fontshare.
- The swap number is the largest thing on its screen: about 120px on phones, 300px on desktop.
- Hindi is written in Roman letters ("Aaj kya banega?"). No Devanagari.

## Shape

- Photos and colour fields have square corners and meet edge to edge.
- Buttons, inputs and choices are full pills, 54 to 74px tall. Nothing is skewed.
- One main action per view.

## Meaning

- Colour marks your change. The original stays cream or white, and is never shown as the worse choice.
- Always show the cost with the gain: extra time and any allergen it adds.
- Protein and time figures come from the demo's engine and are labelled as estimates.

## Not doing

- Skewed buttons, borders on every card, or fact tables in the first view.
- Three equal feature cards.
- Pattern used as wallpaper.
- More than one thing shouting on a screen.

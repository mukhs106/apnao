# Apnao design direction

The website (`src/site.css`) and the app demo (`demo/styles.css`) are built to this. Screens of the build are in `built/`. `round-1/` and `round-2/` are earlier boards, kept for history: the build has less colour and a softer gradient than either.

## Idea

The recipe you grew up with, as it was handed to you, with your change on top and what that change does right beside it.

**Dishes are photographed. Ingredients are cut.** The photo is the original. A cut-paper ingredient is what you added.

## Balance

The page should feel relaxed first, playful second.

- One photo, one colour field, one short line per view.
- Most of any screen is white. If a view has no change to show, it has no gradient.
- Leave generous empty space around every shape and number.
- If a view needs more text, move it down the page or onto its own screen.

## Colour

| Name | Hex | Use |
|---|---|---|
| Paper | `#FFFFFF` | Page background |
| Black | `#111111` | All text, buttons, selected states, the phone's body |
| Cream | `#FFF4E0` | The original recipe. Also the welcome screen and the waitlist |
| Turmeric | `#FFE3A6` | Your change, flat: the ingredient line, the step in the full method |
| Coral | `#F9AE9B` | Only as the glow inside the gradient |

Secondary text is `#6B6B6B`, on white only. Control backgrounds are `#F1F1F1`. Other colours come from the food itself. No dark green and no strong red.

## The gradient

It has one meaning: **this is your change.** It appears behind the swap's number, on the step the swap adds, and nowhere else. On the website that is one section, and only while a swap is chosen. "As it is" is flat cream.

- Turmeric with one coral glow from the bottom right corner. The fade is long, with no visible edge.
- Grain sits only in the glow and fades out with it. The turmeric stays clean, so text is easy to read.
- Built as `.change` and `.is-changed` in both stylesheets, with `grain.webp` as the texture. Keep the two copies the same.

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

- Clash Display 600 for headings and numbers. Switzer 400 and 500 for everything else. Both from Fontshare.
- The swap number is the largest thing on its screen: about 112px in the app, 300px on desktop.
- Hindi is written in Roman letters ("Aaj kya banega?"). No Devanagari.

## Shape

- Photos and colour fields have square corners and meet edge to edge.
- Buttons, inputs and choices are full pills, 54 to 74px tall. Nothing is skewed.
- One main action per view.

## Meaning

- The gradient marks your change. The original stays cream or white, and is never shown as the worse choice.
- Always show the cost with the gain: extra time and any allergen it adds.
- Protein and time figures come from the demo's engine and are labelled as estimates.

## Not doing

- Skewed buttons, borders on every card, or fact tables in the first view.
- Three equal feature cards.
- Pattern used as wallpaper.
- More than one thing shouting on a screen.

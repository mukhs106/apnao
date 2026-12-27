# Apnao design language

The reference for every future build. `src/site.css` implements it: the values here and the variables there must match.

**Scope.** This covers the marketing site. The demo at `/demo` still has its own palette, and moves to this one only when that's decided.

## The idea

Data with cultural warmth. Ingredients are natural; nutrition is precise. Maiella, by Multiverse, draws contour lines that read as a circuit board and a mountain at once. Apnao draws rings that read as a contour map and a sliced onion.

- One hero number per screen. It's the largest thing there.
- The number tells a story. Name the dish and the change next to it: "Add 200 g paneer to chana palak".
- Numbers are true. They come from the demo's engine, and say they're estimates.

## Colour

| Name | Hex | Use | Contrast |
|---|---|---|---|
| Paper | `#F6EEDF` | Page background | |
| Surface | `#FFFBF3` | Cards, inputs, secondary buttons on hover | |
| Ink | `#2B1A12` | Text, footer background | 14.5 on paper |
| Muted | `#6A5446` | Secondary text | 6.1 on paper |
| Terracotta | `#A33B1B` | **The accent.** Primary buttons, step numbers, the waitlist section, errors | 5.7 on paper, both ways |
| Leaf | `#47683A` | **Only a number that got better.** Never a background, icon or decoration | 5.5 on paper |
| Control | `#8C7663` | Input borders | 4.2 on surface |
| Rule | `#E2D5BF` | Hairlines, disabled buttons | decorative |
| Sand | `#CDBBA3` | Secondary text on ink | 8.9 on ink |

Colour never carries meaning alone: a gain also has its number and label.

## Type

One family, **Instrument Sans**, the same as the demo. It has a width axis, so display and body can contrast without a second typeface.

| Role | Size | Weight | Width | Line height |
|---|---|---|---|---|
| Hero number | 144 to 224px | 700 | 75% | 0.85 |
| Headline (h1) | 40 to 64px | 700 | 85% | 1.1 |
| Section title (h2) | 32 to 48px | 700 | 85% | 1.1 |
| Step number | 96px | 700 | 75% | 0.85 |
| Lead, card title | 20px | 400 / 600 | 100% | 1.5 / 1.3 |
| Body | 17px | 400 | 100% | 1.5 |
| Note | 15px | 400 | 100% | 1.5 |

Weights: 400, 600 and 700. Sizes are in rem, so they follow the reader's text size.

## Spacing and shape

One scale, in px: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128**. Nothing in between.

- Section padding: 96 on phones, 128 on desktop. Card padding: 32.
- Tap targets are at least 44px. Buttons and inputs are 52px.
- Corners: 12px for controls, 24px for cards.

## Rings

`src/components/Rings.tsx` draws them from one formula: concentric curves that drift a little from ring to ring, like onion layers or contour lines.

- Background texture only, behind numbers or on a full-colour section. 1.5px lines.
- Faint enough that text on top stays easy to read.
- Never filled, labelled or drawn as a recognisable vegetable.

## Motion

- **200ms**, `cubic-bezier(0.2, 0.9, 0.3, 1.15)`: a small overshoot, then rest.
- Staggers are 60ms.
- Every movement says something. There are three:
  - The hero number rolls from the old value to the new one, digit by digit.
  - Buttons press in when pressed.
  - Joining the waitlist opens the rings outwards around a tick.
- With Reduce Motion on, everything shows its final state at once.

## Buttons

Two styles, one size. Primary is solid terracotta. Secondary is outlined ink. One primary per section.

## Words

Sentence case, plain and warm. Say what changed, then what it costs: "9 g more protein, 3 min longer".

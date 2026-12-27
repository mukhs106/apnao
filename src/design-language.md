# Apnao design language

The reference for every future build. `src/site.css` implements it: the values here and the variables there must match.

**Scope.** This covers the marketing site. The demo at `/demo` keeps its own look until that's decided.

## The idea

A quiet page with one loud moment.

- **Quiet.** White page, big type, real food. No decoration: nothing on the page is there only to fill space.
- **One object: the steel thali.** It opens the page and returns when someone joins the waitlist. Don't add a second symbol.
- **One loud moment: the swap.** A full terracotta section with one huge number that rolls when you choose a swap.
- **Numbers are true.** They come from the demo's engine, say they're estimates, and sit next to what the change costs in time.

Avoid: background patterns, card grids, gradients, icons as decoration, tinted page backgrounds and green.

## Colour

| Name | Hex | Use |
|---|---|---|
| White | `#FFFFFF` | Page background. Text, inputs and the chosen swap on terracotta |
| Terracotta | `#A33B1B` | Main buttons, links, step titles, the swap and waitlist sections |
| Ink | `#2B1A12` | Text, footer, the button on terracotta |

White on terracotta is 6.6:1. Ink on white is 16.7:1.

## Type

Two typefaces from the Indian Type Foundry, one weight each. Contrast comes from the face and the size, never from extra weights.

| Role | Font | Size |
|---|---|---|
| Hero number | Clash Display 600 | 144 to 272px |
| h1 | Clash Display 600 | 48 to 96px |
| h2 | Clash Display 600 | 40 to 72px |
| h3, wordmark | Clash Display 600 | 28 to 36px |
| Lead | Satoshi 400 | 20 to 24px |
| Body, buttons | Satoshi 400 | 18px |
| Note | Satoshi 400 | 16px |

Clash Display has a line height of 1 and -0.02em letter spacing. Satoshi has a line height of 1.5. Sizes are in rem, so they follow the reader's text size, and very narrow screens cap them.

**Loading.** Fontshare, the foundry's own service, delivers both. Don't commit the font files: the licence doesn't allow sharing them through a repository, and this one is public.

## Layout

- One spacing scale, in px: **4, 8, 12, 16, 24, 32, 48, 64, 96**.
- One focal point per section.
- The same gap above and below a section title: 64 on phones, 96 on desktop.
- Details sit right next to what they describe.
- Text is left-aligned. Keep phrases like "3 minutes longer" on one line.

## Shape

- Buttons, inputs and swap choices are full pills, 60px tall. Every tap target is at least 44px.
- Dish photos are round, like a plate.

## Buttons

One filled button per section. The secondary action is an underlined link, never a second button.

## Motion

- **200ms**, `cubic-bezier(0.2, 0.9, 0.3, 1.15)`: a small overshoot, then rest.
- Every movement says something:
  - The number rolls when the swap changes, and once when it's first seen.
  - Buttons press in when pressed.
  - Joining the waitlist sets the thali down.
- With Reduce Motion on, everything shows its final state at once.

## Words

Sentence case, plain and warm. Say what changed, then what it costs: "9 g more. Takes 3 minutes longer."

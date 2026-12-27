# Apnao

Apnao (Hindi for “to embrace,” “to adopt,” “to make one's own”). The project was called `app01` until December 2026. The demo's storage key keeps that name, so nobody loses what they saved.

Explore ingredient swaps for your favorite Indian recipes. See how each change affects nutrition, flavor, and cooking time, then save the version you love.

Two pages, built with Vite and published under `/apnao/`:

- `/`: the marketing site, with the waitlist. React and TypeScript in `src/` (`pages/`, `components/`, `lib/`).
- `/demo/`: the interactive prototype, a checkpoint selector beside a phone-sized app. Plain HTML, CSS and JavaScript in `demo/`, with its images in `public/demo/assets/`. Original full-size photos stay in `assets/images/` and aren't published.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173/apnao/. Demo checkpoints have their own links: `/apnao/demo/#/onboarding`, `#/start`, `#/adjust`, `#/cook` and `#/again`.

`npm run build` writes the site to `dist/`. `npm run lint` and `npm run typecheck` check the code.

### Deploy

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main` or `app01-demo`. It needs the Pages source set to GitHub Actions. Supabase's address and publishable key are in the workflow; both are public by design.

### Design

`src/design-language.md` defines the site's colours, type, spacing and motion. Read it before changing the homepage.

### Analytics

PostHog receives two events, `waitlist_form_viewed` and `waitlist_signup` (with the length of the cooking note, never its text). It sets no cookies. Without a real `VITE_POSTHOG_KEY`, it never loads. The live site reads that key from a repository variable. An EU project also needs its address changed in `index.html`'s Content Security Policy.

### Waitlist

The form saves to a Supabase table. Put `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`, which git ignores; they're read at build time. Apply both files in `supabase/migrations/`: the first creates the table, and the second limits the public key to adding rows. Without the second, anyone can read the list. If the Supabase project changes, update its address in the Content Security Policy in `index.html` too.

```bash
npm test          # engine, saved-record and preservation checks (node --test)
npm run inventory # source inventory and pre/post comparison -> docs/SOURCE-INVENTORY.md
```

Node 22.12 or newer.

## Layout

- `demo/sources/`: byte-for-byte copies of the original data. Never edit these.
  - `misematch/`: recipes, swaps, bundles and items from MiseMatch (git 69caec4).
  - `rozana/`: seed, demo recipes, swap library, image map and sample from the earlier Base44 prototype (formerly named Rozana, git daa9f08). The folder and record IDs keep the old name so they still match the originals.
- `demo/src/catalogue.js`: wraps the sources in one shape. `PUBLISHED` is the public catalogue (published recipes only). Holds the additive demo content: the editorial lead suggestion, development holds, the editorial record and the display layer (`STEP_TEXT`, `PROSE_AMOUNTS`, `NO_SWAP_SHORT`, `RELATED_DISH`).
- `demo/src/engine.js`: pure logic. Derivation (linear scaling by servings ÷ base yield), nutrition from unrounded quantities, combination checks (supported, untested, blocked), serving limits, allergen disclosures, exact ingredient matching, swap rows, replace options for clashing swaps, focus ranking, the one opportunity, ingredient questions and dish search.
- `demo/src/images.js`: which photo goes where, and why. Dish photos appear only on the dish they show.
- `demo/src/app.js`: tabs, screens and actions. `demo/src/store.js` handles persistence: localStorage, then sessionStorage, then memory, with a notice at each fallback.
- `demo/src/batches.js`: Saved favorites (save, dedupe, copy at another size) and cooking history (log, migrate, cook again), as pure functions.
- `docs/SOURCE-INVENTORY.md`: every record with its source, ID, publication state and where it appears.
- `docs/EDITORIAL-NOTES.md`: display wording that differs from the sources, and why.
- `docs/METHOD-AMOUNTS-AUDIT.md`: free-text quantities, times and ratios in method steps.
- `docs/DESIGN_AND_SWIFTUI_GUIDELINES.md`: the design and architecture rules for this app, for the prototype now and the SwiftUI build later. The full skills behind it are in `.claude/skills/`.

## Behaviour notes

- **Onboarding.** Four short steps: welcome, what a change does (chana masala with tofu added, figures from `compare()`), goals and ingredients you avoid (both optional, written to the same Profile settings and starting from what's already set), then "What should we call you?" (optional; Home's heading greets you by name, and Profile can edit it). The last step ends on a larger "Show my recommendations" button. Shown on a first visit with no checkpoint in the link and from the Onboarding checkpoint. Separate questions sit further apart (32 px) than a label and its options (8 px). Every step uses one layout: header at the top, button at the bottom, and the content block placed 2:3 in the space between (`.onboard__body`), so the steps share one rhythm. Skipping or finishing lands on Home. It never touches Saved or cooking history.
- **Changes, not "swaps".** Each change is named by what it does, from its data: added ("Tofu added"), replaced ("Tofu instead of paneer"), left out ("Cashews left out") or an amount changed ("More paneer"). The Adapt sheet groups changes the same way. **Recipes always open as written**, never already adapted. A change for your goals is suggested first, marked Optional; a change needed to leave out something you avoid is shown first under "To leave out …". Nothing is applied until you apply it. When a change brings in an ingredient the recipe already lists (butter → neutral oil where there's oil already), it's listed once with the amounts added together, and the method names it once.
- **Navigation.** Three bottom tabs: Home (recipe browser), Saved and Profile. Each tab keeps its own stack, scroll position and selection, so switching tabs or going Back returns you where you were. Tapping the current tab again returns to its first screen. Adapt and Preview are full-screen sheets with Close; they hide the tab bar and pin their actions to the bottom. The active tab is shown by weight and a solid icon, with no underline. Hover only changes opacity.
- **Home.** A greeting when you've given a name, "What do you feel like cooking?", search, then three parts. **Recommendations** come from `recommend()` in the engine. What you avoid is a hard exclusion: a version that lists it is never recommended, but a dish can still appear when a supported change leaves it out ("Can be made without dairy"). Goals are flexible: dishes rank by the first goal, and a change is suggested only when it meets at least one goal by enough to matter and sets none of the others back by as much. Reasons are short pills, with the ingredient's circle for a suggested change. Your profile shows as small tags under the heading. With nothing set, the section is "Good places to start" and each dish is described as written. **Everyday classics** shows well-known dishes as written. (The Cook again shelf is set aside for now; Saved and cooking history keep every saved and cooked version.) **Browse all recipes** opens the full catalogue. Search covers dish names, descriptions and ingredient names (with aliases).
- **Catalogue.** Only the 10 published MiseMatch recipes are listed. The 17 Base44 prototype recipes (publication unverified or demo-only) stay in the data and still open from a saved or cooked record.
- **Recipe screen.** Dish, current version, time and a compact Servings control first; original yield, multiplier and serving definition sit under Serving details. Then one primary button, Start cooking, with a smaller Save beside it, followed by the Adapt card, whose own actions (Apply, See full preview, Other ways to adapt) are secondary. If the dish lists something you avoid, the card comes first and its Apply is the primary instead. Once a change is applied, the card lists it with Undo. Nutrition is grouped as "Estimated per serving" with one Estimate details disclosure (foods included, serving basis, source and ±15% ranges).
- **Adapt sheet.** "Your changes" lists what's applied, each with its ingredient circle. With one change, Undo goes straight back to the original, since removing it is just the original; with more, Remove opens a preview of the result. Below that, changes that meet your goals come first ("For your goals", with the goals each meets as pills), then the rest grouped by kind. Each row names the change, one outcome and its cost, and opens a preview. When a change clashes with one already applied (tofu and paneer), it is offered as a replacement if the result is supported. General-library rules, unresolved matches (foxtail millet, black chickpeas) and development holds are never offered. Asking about an ingredient answers with the actionable changes, a short no-substitute line (garam masala), or a link to the closer dish (lentils → masoor dal tadka).
- **Preview.** Pictures first, then figures. The change is shown with circles (the dish + what's added, the old ingredient crossed out → the new one), then an at-a-glance row: gains filled, costs outlined, anything added that you avoid bordered. In the pot lists each changed ingredient with its circle and the old amount struck through. Per serving and Time use the same paired bars throughout: hatched for now, solid for the change, with the difference at the right.
- **Goals.** Profile offers any number of: More protein, More fiber, Fewer calories, Less fat and Quicker to cook (`GOALS` in the engine). A change meets a goal only by enough to matter, about the size of the estimate's own range: 2 g protein or fiber, 60 kcal, 3 g fat or 10 minutes a serving. There's no carbs goal, because the data has no carb values. Older saves with one nutrition focus carry over as one goal. Changing goals never changes an applied or saved version.
- **Ingredients you avoid.** Allergen chips plus "Add your own" (onion, garlic…), with suggestions from the ingredient list. Typed ingredients match an ingredient's name or alias as a whole word only. Both read the recipe's ingredient list, never the products you buy, so the app always says to check labels and never calls a dish safe.
- **Estimates.** Figures come from per-100 g values, shown with a ±15% range and labelled illustrative wherever they appear. Carbs aren't in the MiseMatch values, and bone-in goat has no protein or energy value, so those show "Unavailable".
- **Demo recipe.** Saved always shows one read-only recipe (chana masala, tofu added), tagged Demo, alongside anything you save. It's never stored. The example cooking-history entry is tagged Demo too.
- **Saved and history.** Saved holds favorites by dish, version and servings. Saving the same version at the same size twice keeps one record; "Make a different-sized copy" saves another size and leaves the first alone. Cooking history lists every cook with a thumbnail, its date, servings and any containers; Profile links to it in one row. Records from the earlier one-list format are split on load.
- **Cook view.** Method first, with scaled amounts in each step and durations in bold. Parallel work is placed where it starts (the tofu is fried while the chickpeas simmer). Audited free-text liquids scale with the batch (`PROSE_AMOUNTS`). Tapping a step keeps your place, and the Ingredients jump returns to it. After "Done cooking", packing into containers is optional; "Done" finishes without it.
- **Research log.** Previews, applies, saves, cooks and goal and avoid changes are logged to `state.events` in browser storage for research. They're never shown in the UI.
- **Demo controls.** On desktop, "Walk through Apnao" sits beside the phone: a vertical line with a dot per checkpoint (done and current dots filled, the rest outlined) and an outlined Restart this checkpoint button. Below 760 px the app fills the screen, opens on Home, and the checkpoints are tucked behind "Demo controls" under the app.
- **Home preferences.** Picked for you shows the goals and flags shaping it as icon + label (protein, leaf, flame, drop, clock; a crossed circle for what you avoid), with one line saying how the list is ordered (by the first goal). Edit opens Your preferences on top of Home; Back shows Home updated. Reason pills use the same plain change lines as the recipe's Adapt card, never a version's written name, and goal pills only for goals met by the threshold.
- **Adapt card.** On a recipe as written, the suggested change (the one Home picked, else the best for your goals, else the dish's own) is one card headed Adapt this recipe: why it suits your goals or what you avoid; per-serving gains (filled) and tradeoffs such as time and allergen families added (outlined; dashed for families); then each swap as a plain line ("Use tofu instead of paneer", with the new amount), grouped by the family it leaves out; then Apply, with See full preview beside it. After applying, the card becomes Adapted, listing the same changes against the original, with Undo and Edit changes. Wording: Adapt for changing a recipe, Edit for revising a preference or a choice already made.
- **Design system.** Ink on paper. Selected always means filled ink (goal, flag, filter and servings chips). Light mode only: the mode the design is made in. Colour is used sparingly and only where it means something: `--gain` (muted turmeric #EAD9A6, text #54311A, 8.2:1) marks what a change gives you per serving, on the Adapt card, Adapt list and Home's reason pills and the "N changes" count on the Adapt card. An allergen family a change adds ("Adds soy") is never coloured: paper, a dashed ink edge and the words; nothing is urgent, so no pill is red or pink. Gain tags carry no icon (the figure says it). Everything colour marks is also said in words and shape, so the layout reads in greyscale. Dishes without a photo show their initial in the same frame as a photo. Grey has two roles, both tokens: `--muted` for secondary text and `--rule` / `--rule-strong` for hairlines; there are no grey fills. Radii: `--r-pill` for chips, pills, inputs, steppers and icon buttons; `--r-card` for cards, grouped lists, buttons and callouts; `--img-radius` for photos. Spacing uses the `--s-1`…`--s-8` scale. Selecting a chip never changes its size, hover changes opacity only, focus rings are always drawn.
- **Profile.** Name card (initial, name, "Saved on this device", Edit); goals and ingredients to flag as chips, each flag chip with its ingredient photo (or initial); Other ingredient opens a search field in place, and what you pick joins the other chips and is removed with one tap (matched by whole word, `flaggedIn(derived, flags, terms)`); default servings as As written, 1, 2, 4 or Other (any number, typed in place); one row into cooking history; About (How estimates work, Allergens and labels, Photo credits). Settings never change an applied or saved recipe.
- **Photos.** One image system: 3:2 wide frames (recipe hero, lead recommendation), 4:5 cards (shelves, Saved), square thumbnails (list rows), all with a 4 px radius. Each dish photo has a focal point (`pos` in `demo/src/images.js`) so the food stays centred in any crop. Ingredients use circles, on Home pills, in Adapt and in Preview. Credits are listed only under Profile → Photo credits and in `assets/images/manifest.json`, never beside a photo. Frames have no grey fill; a photo that fails to load becomes its initial-letter placeholder. Chana palak, aloo paratha and punjabi kadhi are Unsplash photos; the other dish photos are Pexels images whose page links and photographer credits are still pending. Ingredient photos (`assets/images/ingredients/`) are Unsplash images at 160 and 320 px, plus generated images supplied for the project (paneer, potato, cauliflower, chana dal, basmati, ghee, yogurt, soy yogurt, milk), cropped square and kept at their 76–84 px source size. All are mapped once in `demo/src/images.js`; a typed ingredient or a recipe-written option uses the photo of the catalogue ingredient it names. Ingredients without one show their initial.
- **Storage.** Browser data saved under the old `rozana-demo:v1` key is read once and carried over to `app01-demo:v1`.

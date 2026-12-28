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

`design/direction.md` covers both the site and the demo: colours, type, the grain, spacing and what to avoid. Read it before changing how anything looks.

### Analytics

PostHog receives four events: `waitlist_form_viewed`, `waitlist_signup`, `demo_link_clicked` and `how_it_works_step_selected`. It also gets errors, and a log line when a signup saves or fails. No emails are sent, and it sets no cookies. Without a real `VITE_POSTHOG_KEY`, it never loads. The live site reads that key from a repository variable or secret. An EU project also needs its address changed in `index.html`'s Content Security Policy.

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

- **Onboarding.** Four short steps: welcome, what a swap does (chana masala with paneer, figures from `compare()`), what you want and avoid (both optional, written to the same Profile settings), then your name (optional). Shown on a first visit with no checkpoint in the link and from the Onboarding checkpoint. Skipping or finishing lands on Home. It never touches Saved or cooking history.
- **Changes, not "swaps".** Each change is named by what it does, from its data: added ("Tofu added"), replaced ("Tofu instead of paneer"), left out ("Cashews left out") or an amount changed ("More paneer"). The Adapt sheet groups changes the same way. **Recipes open as written** from every list. The one exception is Home's lead, which opens with the swap it shows. The recipe's switch always has "As it is" first. When a change brings in an ingredient the recipe already lists (butter → neutral oil where there's oil already), it's listed once with the amounts added together, and the method names it once.
- **Navigation.** Four text tabs: Home, Search, Saved and Profile. Each keeps its own stack and scroll position. Tapping the current tab again returns to its first screen. The recipe, cook, Adapt and Preview screens hide the tab bar.
- **Home.** A greeting with today's protein (an example: the demo has no food diary), "Cook this tonight", five kinds of dish to browse, and your saved versions. Tonight's dish comes from `recommend()` in the engine. What you avoid is a hard exclusion: a version that lists it is never recommended, but a dish can still appear when a supported change leaves it out. Goals are flexible: dishes rank by the first goal, and a change is suggested only when it meets a goal by enough to matter and sets none of the others back by as much.
- **Search.** "What do you have?" Four ingredients to start from, or type a dish or ingredient (aliases count). All recipes opens the full catalogue.
- **Catalogue.** Only the 10 published MiseMatch recipes are listed. The 17 Base44 prototype recipes (publication unverified or demo-only) stay in the data and still open from a saved or cooked record.
- **Recipe screen.** The photo, the name, and a switch between "As it is" and up to two swaps. Choosing one applies it straight away, and the number below changes with its cost in time and any allergen it adds or leaves out. If the dish lists something you avoid, the main button makes the version without it. Below: what changes in texture, taste and steps, then the ingredients, with your change highlighted and spices tucked under "From the masala dabba". Other ways to change it, all the steps, the numbers and label checks come last.
- **Adapt sheet.** "Your changes" lists what's applied, each with its ingredient drawing. With one change, Undo goes straight back to the original, since removing it is just the original; with more, Remove opens a preview of the result. Below that, changes that meet your goals come first ("For your goals", with the goals each meets as pills), then the rest grouped by kind. Each row names the change, one outcome and its cost, and opens a preview. When a change clashes with one already applied (tofu and paneer), it is offered as a replacement if the result is supported. General-library rules, unresolved matches (foxtail millet, black chickpeas) and development holds are never offered. Asking about an ingredient answers with the actionable changes, a short no-substitute line (garam masala), or a link to the closer dish (lentils → masoor dal tadka).
- **Preview.** The dish and what is added, then the gains and costs in words, what changes in the pot, and paired bars per serving and for time: grey for the original, black for the change.
- **Goals.** Profile offers any number of: More protein, More fiber, Fewer calories, Less fat and Quicker to cook (`GOALS` in the engine). A change meets a goal only by enough to matter, about the size of the estimate's own range: 2 g protein or fiber, 60 kcal, 3 g fat or 10 minutes a serving. There's no carbs goal, because the data has no carb values. Older saves with one nutrition focus carry over as one goal. Changing goals never changes an applied or saved version.
- **Ingredients you avoid.** Allergen chips plus "Add your own" (onion, garlic…), with suggestions from the ingredient list. Typed ingredients match an ingredient's name or alias as a whole word only. Both read the recipe's ingredient list, never the products you buy, so the app always says to check labels and never calls a dish safe.
- **Estimates.** Figures come from per-100 g values, shown with a ±15% range and labelled illustrative wherever they appear. Carbs aren't in the MiseMatch values, and bone-in goat has no protein or energy value, so those show "Unavailable".
- **Demo recipe.** Saved always shows one read-only recipe (chana masala, tofu added), tagged Demo, alongside anything you save. It's never stored. The example cooking-history entry is tagged Demo too.
- **Saved and history.** Saved holds favorites by dish, version and servings. Saving the same version at the same size twice keeps one record; "Make a different-sized copy" saves another size and leaves the first alone. Cooking history lists every cook with a thumbnail, its date, servings and any containers; Profile links to it in one row. Records from the earlier one-list format are split on load.
- **Cook view.** One step fills the screen, with scaled amounts. A step your swap adds or changes sits on that ingredient's colour and says "Your step". Parallel work is placed where it starts (the tofu is fried while the chickpeas simmer). Audited free-text liquids scale with the batch (`PROSE_AMOUNTS`). Ingredients opens the list and returns to your step. After "Done cooking", packing into containers is optional; "Done" finishes without it.
- **Research log.** Previews, applies, saves, cooks and goal and avoid changes are logged to `state.events` in browser storage for research. They're never shown in the UI.
- **Demo controls.** On desktop, "Walk through Apnao" sits beside the phone. Below 760 px the app fills the screen, opens on Home, and the checkpoints are tucked behind "Demo controls" under the app.
- **Design system.** The website follows `CLAUDE_CONTEXT/DESIGN.md`; its illustrations and grain come from `npm run illustrations` (needs Google Chrome). The demo follows `design/direction.md`: every coloured background is one ingredient, blurred and sprayed into grain, and a recipe takes the colour of the swap you chose. `npm run fields` remakes them from the drawings (needs Google Chrome). Everything colour marks is also said in words. Light mode only.
- **Profile.** Your name; "I want" (goals) and "I avoid" (allergens and any other ingredient, matched by whole word) as chips; default servings; cooking history; About. Settings never change an applied or saved recipe.
- **Photos.** Dishes are photographed; ingredients are cut-paper drawings in `public/demo/assets/images/cut/`. The drawings are placeholders for the founder's own: replace a file under the same name, then run `npm run fields` so the backgrounds follow. Both are mapped in `demo/src/images.js`. An ingredient without a drawing shows its initial. Each dish photo has a focal point (`pos`). Credits are listed only under Profile → Photo credits and in `assets/images/manifest.json`. Chana palak, aloo paratha and punjabi kadhi are Unsplash photos; the other dish photos are Pexels images whose page links and photographer credits are still pending. The older ingredient photos in `ingredients/` are no longer used.
- **Storage.** Browser data saved under the old `rozana-demo:v1` key is read once and carried over to `app01-demo:v1`.

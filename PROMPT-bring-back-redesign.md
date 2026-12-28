# Prompt: bring selected redesign changes into the live app

Paste everything below the line into a new Claude Code session opened on the `app01` repo.

---

## Context

- The live site is https://mukhs106.github.io/app01/. It is built from the `app01-demo` branch, which holds all the work that has been pushed and merged. **Keep everything on `app01-demo`.** This job adds to it. It does not replace it.
- An earlier redesign lives on the pushed branch `claude/app-screens-brand-shapes` (tip `252b123`). It was never merged, so none of it reached the live site. I want **only the items listed below** brought across. Anything from that branch that isn't listed was left out on purpose, for example the arch "dome" image shape, which is better without it.
- Work on a new branch off the latest `origin/app01-demo`. Do not merge `claude/app-screens-brand-shapes` wholesale. Port each item by hand into the current code, using `git show claude/app-screens-brand-shapes:<file>` and `git diff origin/app01-demo...claude/app-screens-brand-shapes -- <file>` as reference.
- The rules from earlier still apply:
  - Don't touch `sources/`.
  - Add no dependencies, and reuse existing components.
  - Never load remote Base44 image URLs.
  - Never say a dish is safe; always say to check the label.
  - Save everything locally.
  - Settings must never change a recipe someone has already applied or saved.
  - Run `npm test` after.

## Step 1: look before changing anything

1. Open the live site in a browser at phone width (375 to 392px) and go through it: onboarding, Home, a recipe and its change preview, Saved and Profile. Clear `localStorage` first so onboarding appears.
2. Serve `claude/app-screens-brand-shapes` locally, for example from a temporary `git worktree`, and go through the same screens.
3. For every item below, check whether `app01-demo` already does it. Record each one as **present**, **partly present** or **missing**, and fix only what isn't fully there.

## Step 2: the changes to bring back

### Layout and buttons
- The phone frame is 392px wide, with a height of `min(844px, 100vh − 80px)`.
- Button labels always stay on one line (`white-space: nowrap`). Check that no button wraps at 360px, 390px and desktop width.
- Hovering only changes opacity. Links and rows get no underline on hover. On the live Home screen, the recipe title "Chana palak" gets underlined on hover; fix that.
- The selected bottom-nav tab has no underline and no indicator bar. The live site currently shows both an underlined label and a bar above it; remove both. Show the selected tab with weight and colour only.

### Home
- Greet the person by name at the top of Home, using the name they gave in onboarding. If no name is set, show the current heading.

### Onboarding
- Keep the progress bar and the back button.
- Add a name step: "What should we call you?". It is optional and saved locally. The name is shown on Home and in Profile, where it can be edited.
- **Fix the spacing.** On the live site, every step's content is bunched at the top, with a large empty gap above the bottom button. Spread each step over the screen using a rule you define once and reuse on every step, built from the spacing tokens in `styles.css`. One option: the header (progress bar and back button) stays at the top, the CTA stays at the bottom, and the content block is centred vertically, or positioned at a fixed ratio, in the space between. All steps should share the same rhythm. Check the result at 667px and 844px viewport heights.
- Use the same selection style for chips in onboarding as in Profile (see the design system section below).

### Recipe preview
- Bring back the more visual change preview:
  - each change is a row with a small ingredient photo, or an initial-letter placeholder when no photo exists
  - section headings have icons
  - the before and after are easy to read at a glance
- If `app01-demo` already shows changes another way, compare the two (see "Two ways of doing the same thing" below) and keep the better one.

### Profile
The live Profile is far too wordy. Rebuild it on the redesign branch's structure:
- **A name card at the top** with the avatar initial, the name, "Saved on this device" and Edit.
- **Your goals** must be multi-select pill chips, with the options from the branch: More protein, More fiber, Fewer calories, Less fat, Fewer carbs and Quicker to cook. Replace the live radio list and its long description of each option. One short helper line is enough.
- **Ingredients to flag** uses the same pill chips: Dairy, Egg, Wheat or gluten, Peanuts, Tree nuts, Soy, Sesame, Mustard and Coconut. Replace the live checkboxes.
- **Custom ingredients:**
  - People can add any ingredient at all, not only ones that appear in a recipe.
  - An added ingredient shows as a chip that can be removed.
  - Where ingredients are shown with images, use the local photo when one exists; otherwise use the initial-letter placeholder (`ingredientAvatar` in `src/images.js`).
  - The engine flags recipes that contain a typed ingredient by whole word. Port `flaggedIn(derived, flags, terms)` and its test from the branch.
- **Fix the add-ingredient row:**
  - Remove the line "From each recipe's ingredient list only."
  - Remove the "Always check the label" link here. It is repeated in About further down the same page.
  - Give the input and the button more rounded corners, matching the pill chips above.
  - Fix the spacing in and around the row so it lines up with the chip grid.
  - Consider a plus-only icon button, with an accessible label such as `aria-label="Add ingredient"`, instead of "+ Add". Keep it if it is clear and passes a tap-target check of at least 44×44px. Enter in the field must also add the ingredient.
- **Default servings:** the live dropdown has 13 options, and the branch's segmented control (As written, 1, 2, 4, 6) is too limited. Design a compact control:
  - common choices, plus an "Other" option that lets the person type any number, such as 3 or 8
  - it must not take more space than one row
  - Other could be a chip that turns into a small number input in place, or a stepper (− 4 +) next to an "As written" option
  - choose one and explain why
  - it still applies only to newly opened recipes
- **Cooking history:** keep the live approach, a single row in Profile that opens its own page, because it is more concise than the branch's in-place list. Then consider whether it would be stronger as part of another feature, such as recent cooks on Saved, or a "Cook again" on Home that shows thumbnails. Recommend one in the report, but do not move it without saying why.
- **Appearance:** keep it, styled with the design system below.
- **About:** keep only these three entries:
  - **"How changes and estimates work"**: rename it to something shorter and clearer, such as "How estimates work".
  - **"Always check labels"**: rename it, for example "Allergens and labels".
  - **Photo credits**
  - Also keep "See intro again" if it fits, and put your proposed names in the report.
- Remove duplicated and redundant text across the whole page. Say each thing once. That includes:
  - "Saved on this device", which appears three times on live
  - "No focus set"
  - "Nothing set"
  - "Follows your device's light or dark setting"
- Keep the closing line "Settings never change a recipe you've already changed or saved" once, at the bottom.

### Under the hood
- `flaggedIn` takes typed terms and matches them by whole word, with a test in `tests/engine.test.mjs`.
- Saved state gains `goals[]`, `flagTerms[]` and `name`.
- Migrate the old single `focus` value into `goals`, so existing users keep their choice.
- Bump the storage version if needed, and make sure no existing saved data is lost.

## Visuals

I previously asked for the app to be more visual, and the redesign branch does this better in places:
- ingredient photos in previews
- thumbnails in lists
- photo positions set so the food stays centred in every crop
- photo cards on Home

Wherever the branch adds a visual that `app01-demo` doesn't have, bring it across in the same way:
- local files only
- credited in `assets/images/manifest.json` and `PHOTO_CREDITS`
- an initial-letter placeholder when there is no photo
- no grey empty boxes

The live Home currently shows large empty grey rectangles before photos load, or when they are missing. Fix that.

## Two ways of doing the same thing

Wherever `app01-demo` and the branch do the same job differently, decide on purpose: for example selection chips, the recipe preview, the saved-recipe flow, ingredient avatars and the servings control.
1. Compare both on **design**: consistency with the rest of the app, clarity and density.
2. Compare both on **function**: does it work, is it accessible, are there edge cases.
3. Keep the better one, or combine them, and remove the other so there is one way.
4. List every decision in the report: what you kept, what you removed and why.

## Design system: be intentional

Look at the two Profile screenshots side by side, the live one and the branch one. They read like two different apps:
- the selected chips in one are rounded, black and white, and solid black when selected
- the other suddenly uses lots of grey: grey cards, grey segmented controls, a grey name card

Settle on one system and apply it to every screen:
- **Colour:** mostly black and white. Selected means filled ink (black background, white text) everywhere: goal chips, flag chips, filter chips, the servings control and the theme control. Use grey only for one clearly defined role, such as secondary text or a hairline, and define it as a token, not as an ad-hoc fill. Decide whether the grouped lists and segmented controls need a grey background at all. If not, use white with a hairline border or no container.
- **Shape:** one radius scale. Pills for chips, inputs and the add button. One consistent radius for cards and grouped lists.
- **States:** selection must not change a chip's size, so no tick icon that makes the chip wider. Hover changes opacity only. Focus rings must be visible.
- **Type and spacing:** use the existing tokens, with the same heading, helper-text and section spacing in Profile, onboarding and Home.
- Check light and dark mode.

## Step 3: verify, commit and push

1. Run `npm test`. All tests must pass, including the new `flaggedIn` term test.
2. In the browser, at 360px, 390px and 1280px, in light and dark mode, check:
   - onboarding from a cleared state, including spacing, back, progress and the name step
   - the Home greeting
   - no wrapped buttons and no horizontal scroll
   - nav tabs and hover
   - in Profile: goals, flags, adding a custom ingredient that is not in any recipe (it still adds and shows a placeholder letter), and that a typed term such as "onion" flags pav bhaji
   - the servings "Other" option with 3, and that it applies to a newly opened recipe but not to a saved one
   - About, cooking history and Photo credits
3. Commit in logical pieces with clear messages, then push the branch. Open a PR into `app01-demo` if `gh` is signed in; otherwise give me the push link.

## Report back

When everything is committed and pushed, send me:
1. A table with each item above, its state before (present, partly present or missing) and what you did.
2. Each "two ways" decision: what you kept and why.
3. The design-system rules you settled on: colours, radii, selected state and spacing rule.
4. Your recommendation for cooking history, the servings control you chose, and the new About names.
5. Duplications and redundancies you removed.
6. The `npm test` result, screenshots of onboarding, Home and Profile, and the branch, commit and PR links.

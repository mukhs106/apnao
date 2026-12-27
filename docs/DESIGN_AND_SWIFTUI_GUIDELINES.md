# Design and SwiftUI guidelines

The working rules for Apnao, in one place. Read this first; open the full skills only when a task needs the detail.

Today the app is a web prototype (HTML, CSS, JavaScript). There is no Swift code yet. So each section says when it applies:

- **Now**: applies to the prototype and carries over to the native app.
- **Native**: applies once the SwiftUI build starts. Kept here so the prototype doesn't drift away from it.

## Sources

| Source | Local copy | Version | Use it for |
| --- | --- | --- | --- |
| [twostraws/swiftui-agent-skill](https://github.com/twostraws/swiftui-agent-skill) (MIT) | `.claude/skills/swiftui-pro/` | `f2920b6` | Writing and reviewing SwiftUI |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) (MIT) | `.claude/skills/apple-design/` | `1a49b22`, plugin edition | Reviewing design against Apple's Human Interface Guidelines (HIG) |

The full Apple repository also contains about 120 pages of Apple's own HIG text. Its MIT license doesn't cover that text, so it isn't copied here. The plugin edition leaves it out. Read the pages at [developer.apple.com/design](https://developer.apple.com/design/human-interface-guidelines/).

API names and version numbers in the Native sections come from the SwiftUI skill. Check them against Apple's documentation when the build starts.

**When rules disagree:** accessibility first, then a decision recorded in the README, then the HIG, then the suggestions in either skill.

---

## 1. Principles (Now)

1. **One job per screen.** If you can't name the job in a sentence, the screen needs splitting or cutting.
2. **Content leads, controls follow.** Fewer visible controls, with secondary ones a tap away.
3. **Familiar structure, distinctive content.** Navigation and controls behave the way iOS users expect. Identity lives in color, type, photography, voice and one or two signature moments.
4. **People stay in control.** Everything can be skipped, undone, edited and deleted.
5. **Every state is designed.** Empty, loading, error, blocked, offline and longest-text count as part of the screen.
6. **Measure, don't guess.** State contrast ratios, sizes and counts instead of "looks small".

## 2. Accessibility floor (Now)

These are requirements, not polish.

- **Text scales** with the person's setting, up to at least 200%, without clipping or losing hierarchy. On the web that means `rem`, for line heights too.
- **Text size:** 17 pt default for body, 11 pt minimum for anything.
- **Contrast:** 4.5:1 for text. 3:1 is acceptable for text of 18 pt or more, and for bold text. Aim for 7:1 on small text.
- **Touch targets:** 44 × 44 pt, with space between neighbors.
- **Never color alone.** Pair it with words, an icon or a shape.
- **Every icon-only control has a name** for screen readers. Decorative images are hidden from them.
- **Honor system settings:** reduced motion, increased contrast, reduced transparency.

## 3. Visual system (Now)

### Type

Use named roles, never raw sizes. These are Apple's default sizes, so the roles map one to one to SwiftUI text styles.

| Role | Size / line height (pt) | Weight | SwiftUI |
| --- | --- | --- | --- |
| Large title | 34 / 41 | Regular or bold | `.largeTitle` |
| Title 1 | 28 / 34 | Regular or bold | `.title` |
| Title 2 | 22 / 28 | Regular or bold | `.title2` |
| Title 3 | 20 / 25 | Regular or semibold | `.title3` |
| Headline | 17 / 22 | Semibold | `.headline` |
| Body | 17 / 22 | Regular | `.body` |
| Callout | 16 / 21 | Regular | `.callout` |
| Subhead | 15 / 20 | Regular | `.subheadline` |
| Footnote | 13 / 18 | Regular | `.footnote` |
| Caption 1 | 12 / 16 | Regular | `.caption` (sparingly) |
| Caption 2 | 11 / 13 | Regular | `.caption2` (avoid) |

A brand typeface belongs in display text first. It must be bundled with the app, licensed for app use, and scale with the text setting.

### Color

- Name colors by role (`surface`, `label`, `label-secondary`, `separator`, `accent`, `gain`), not by appearance.
- Every role has a light value, a dark value and a stated contrast ratio.
- One color means one thing on every screen.
- Brand color goes on primary actions and status, or into content. Not onto every control.

### Space, shape and layout

- Spacing comes from the scale: 4, 8, 12, 16, 20, 24, 32, 48. A value that isn't on it needs a reason.
- One radius per kind of thing. Nested corners look concentric.
- Lay out by available space, never by device model. Every feature stays available at every size.
- Respect safe areas using the system's insets. Don't add a fixed guess on top of them.
- Keep important actions in the middle or lower part of the screen.

### Icons and images

- One icon family, one stroke weight, matched to the text beside it. Filled for the selected tab.
- Icons are vector. Photos need three times their display size in pixels.
- No image ships until its source and license are recorded.

### Materials

Liquid Glass is only for the floating layer of navigation and controls: tab bar, toolbar, sheets. Never on cards, rows or behind body text. In SwiftUI, standard bars get it automatically, so don't imitate it.

## 4. Interaction (Now)

- **Tab bar:** top-level places only, never actions. Always visible except under a modal. Each tab keeps its own place.
- **Back** always goes back one screen, including the system or browser gesture.
- **Sheets:** one at a time, for one short task. Close or Cancel on the leading edge, the confirming action on the trailing edge. Swipe down dismisses. Half-height is worth considering.
- **Primary buttons:** one per view, two at most. Show priority with style, not size.
- **Feedback** appears where the action happened. Alerts are only for things that can't be undone.
- **Destructive actions:** offer undo when possible, otherwise ask to confirm.
- **Search:** one obvious place, with suggestions and a useful no-results state.
- **Onboarding:** short, optional, skippable, and easy to find again.
- **Motion:** short, purposeful, interruptible. Avoid it on frequent actions.

## 5. Words (Now)

- A button says what it does, and keeps the same name through the whole flow.
- One term per concept. Pick it once and use it everywhere.
- Errors say what happened and what to do next.
- Use American spelling and sentence case. Apple prefers title case for buttons; sentence case is this app's existing style and is fine as long as it's consistent.
- Never call a dish safe for an allergy. Figures are always labeled as estimates.

## 6. Architecture

### Now

- **Keep the rules out of the screens.** Scaling, nutrition, compatibility, allergens and recommendations are pure functions with tests. Screens only format and display.
- **Domain code returns data, not sentences.** Identifiers and numbers come out; the interface turns them into words. That keeps it portable and translatable.
- **Identify things by ID**, never by matching display text.
- **One source of truth** for each piece of state. Demo tooling stays separate from product state.
- **One file per screen**, shared components in their own files, grouped by feature.
- **No feature without tests** for its rules.

### Native: project setup

- Current baseline in the SwiftUI skill: iOS 27 target, Xcode 27.1, Swift 6.4 with strict concurrency. The skill treats iOS 27 as the default for new apps; choosing it is still our decision, because it limits who can install the app.
- Folders by feature (`Home`, `Recipe`, `Adapt`, `Cook`, `Saved`, `Profile`), plus `Domain`, `DesignSystem` and `Data`.
- One type per file. No third-party packages without agreement. No secrets in the repository.
- Set up a launch screen. Don't rely on `UIRequiresFullScreen`.

### Native: views and state

- Split views into separate `View` structs, not computed properties that return `some View`.
- Keep logic out of `body`. Button actions call methods.
- Shared state: `@Observable` classes marked `@MainActor`, owned with `@State`, passed with `@Environment` or `@Bindable`. Avoid `ObservableObject` and `@Published`.
- `@State` is always `private`.
- Lists use stable IDs from the data, never indexes.
- Don't use `@AppStorage` inside an `@Observable` class, or for anything sensitive.
- Avoid `AnyView`, `Binding(get:set:)` in `body`, and `if`/`else` where only a modifier value changes.

### Native: navigation and components

- `TabView` with the `Tab` API and an enum selection. One `NavigationStack` per tab with `navigationDestination(for:)`.
- `sheet(item:)` for a sheet about a particular thing. Attach a confirmation dialog to the button that opens it.
- Prefer the system component: `searchable`, `Stepper`, `DisclosureGroup`, `LabeledContent`, `ContentUnavailableView`, `Label`, SF Symbols.
- `Button`, not `onTapGesture`. Every icon button also has text, even when it's hidden.
- Place toolbar items by purpose (`.cancellationAction`, `.confirmationAction`, `.primaryAction`).

### Native: layout, text and performance

- Use size classes, `containerRelativeFrame` and `ViewThatFits`. Never `UIScreen.main` or a fixed phone width. iPad windows resize, and iPhone Duo changes size when it folds.
- Design values live in one constants type. Custom sizes scale with Dynamic Type.
- Format numbers, dates, lists and units with `FormatStyle`. User-facing text goes in a String Catalog.
- Filter typed text with `localizedStandardContains`.
- Sort and filter outside `body`. Use lazy stacks for long lists.
- `async`/`await` only, no Grand Central Dispatch. Show errors caused by a person's action; don't just log them.

## 7. From prototype to SwiftUI

| Prototype | SwiftUI |
| --- | --- |
| `draft().stacks[tab]`, `push`, `pop` | `NavigationStack(path:)` for each tab |
| `TABS`, `tabbar()` | `TabView` with `Tab` |
| Screens in `MODAL` (Adapt, Preview) | One sheet, with Preview pushed inside it |
| `appbar()` | `navigationTitle` and `toolbar` |
| CSS custom properties | Asset catalog colors and a `DesignSystem` type |
| `btn()` kinds | `ButtonStyle`s |
| `<details>` disclosure | `DisclosureGroup` |
| `servingsControl()` | `Stepper` or one custom stepper view |
| Empty and not-found screens | `ContentUnavailableView` |
| `demo/src/engine.js`, `demo/src/batches.js` | Swift `Domain` module, checked against the same test cases |
| `demo/sources/*.js`, `demo/src/catalogue.js` | Bundled JSON decoded into `Codable` types |
| `demo/src/store.js` | SwiftData or a file store, behind a protocol |

## 8. Checklist before calling a screen done

- [ ] Its one job is obvious, with one primary action
- [ ] Works at 320 pt wide and with text at 200%
- [ ] Contrast checked with numbers, in every supported appearance
- [ ] Targets are at least 44 pt, and every control has a name
- [ ] Back, close, undo and delete all work
- [ ] Empty, error, blocked and longest-text states checked
- [ ] Only named tokens: no raw colors, type sizes or one-off spacing
- [ ] Terms and spelling match the rest of the app
- [ ] New rules have tests, and `npm test` passes

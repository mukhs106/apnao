# Decisions log

2026-12-27 — Colour palette: Match Struck. Near-white background, tiger red primary, match yellow accent, dark warm section for the swap number.
2026-12-27 — Illustrations: 3D rendered ingredient style with film even grain. Line illustrations only for small UI elements.
2026-12-27 — Fonts: Clash Display + Switzer (Fontshare). No other fonts.
2026-12-27 — Analytics: PostHog (not Google Analytics). One project for site and app.
2026-12-27 — Backend: Supabase. Anon/publishable key on frontend only. RLS on all tables.
2026-12-27 — Deployment: GitHub Actions to GitHub Pages. Trigger on push to main.
2026-12-27 — Scope: South Asian only. Generic recipe swaps would erase the moat.
2026-12-27 — Repo storage key kept as app01 to preserve saved user data in demo.
2026-12-27 — Colour values: sampled from the ingredient illustrations. Tomato #F16541 replaces tiger red, paneer #EDB151 replaces match yellow. Full table in DESIGN.md.
2026-12-27 — Swap section: three tiles compared side by side replace the single large protein number. The comparison is the product.
2026-12-27 — Hero: thali illustration added beside the food photograph, which stays.

The entries below replace any above that disagree with them.

2026-12-27 — Font: Clash Grotesk medium/semibold (not Clash Display, never bold weight).
2026-12-27 — Illustrations: flat graphic style, film even grain 8–12% opacity, no 3D/airbrushed.
2026-12-27 — One dark section maximum (footer). No dark section backgrounds elsewhere.
2026-12-27 — Comparison section: ingredient tiles with illustration + number + delta badge + tradeoff. No giant single number.
2026-12-27 — Analytics: PostHog. Backend: Supabase. Deployment: GitHub Actions to GitHub Pages.
2026-12-27 — Scope: South Asian dishes only. Generic swaps erase the moat.
2026-12-27 — Demo storage key kept as app01 to preserve saved user data.
2026-12-27 — Hero: the thali is the main picture. The food photo moved to the swap section, because the same bowl was showing twice in a row.
2026-12-27 — Swap section: the ingredient you pick lands on the dish, and each tile has a bar on one shared scale.
2026-12-27 — Demo recipe screen: the version picker shows each ingredient and its number. The panel leads with the change (+9 g), then before and after bars, then the cost (time, allergens).
2026-12-27 — Demo font: Clash Grotesk semibold, to match the website.
2026-12-27 — Hero thali turns once every 14 seconds and its katoris are interactive. It stops on hover, and for anyone who asks for less motion.
2026-12-27 — "See what changes" label removed. Swap section is headed "Pick your version", with no food photo, so chana masala isn't shown twice.
2026-12-27 — Fourth section added: three featured swaps.
2026-12-27 — App home: greeting, today's protein, "Cook this tonight", browse by dish, "Your saved". "Aaj kya banega?" removed.
2026-12-27 — Platform: iOS first. Dish names stay in their original language.

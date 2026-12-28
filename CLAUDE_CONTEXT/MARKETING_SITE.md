# Apnao marketing site

Live at: https://mukhs106.github.io/apnao/
Demo at: /demo — never modify demo code

Page sections in order:
1. Hero — the problem and the promise. Gold gradient with grain, headline, waitlist CTA, and a slowly turning thali. Each katori lights up and shows one swap
2. Swap comparison, "Pick your version" — chana masala as it is, with tofu, with paneer
3. How it works, "Same dish, your version" — three steps on a line, a phone showing the chosen step, "Try the demo"
4. Featured swaps, "Swaps people are already making" — roti, chana masala, dal makhani
5. Waitlist — pink gradient with grain, email form, ingredient illustrations
6. Footer — dark, minimal

Figures: chana masala, tofu, palak paneer and rice follow the demo's data. Roti is +4 g for three rotis, about 1.2 g each: don't write it as +4 g per roti. The dal is 60 g of Greek yogurt a serving. Roti and dal makhani aren't in the demo yet.

Share image and favicons: `npm run share` remakes `og-image.png`, `favicon.ico` and `apple-touch-icon.png`.

Deployment: every push to `app01-demo` (the default branch) or `main` builds and publishes the site. Work on any other branch is not live until it is merged.

Supabase: waitlist table with RLS enabled. Anon key in .env.local (never commit).
PostHog: installed, two events (waitlist_form_viewed, waitlist_signup).

Still to do before launch:
- A real photo of dal makhani. The card uses another creamy dal for now
- Real Instagram link
- Real contact email (currently hello@apnao.app placeholder)
- PostHog key in .env.local
- Real Supabase end-to-end signup test
- Retake the three phone screens (`public/images/demo-pick`, `demo-swap`, `demo-cook`) if the demo changes
- Never show the same photo twice in a row

# Apnao marketing site

Live at: https://mukhs106.github.io/apnao/
Demo at: /demo — never modify demo code

Page sections in order:
1. Hero — yellow-gold background + grain, headline, waitlist CTA, and the thali as the only picture. No food photo here
2. Swap comparison — warm light background, wide food photo, three ingredient tiles, one sentence that follows the selected tile
3. How it works — near-white, three steps, each with its own demo screen, "Try the demo" button
4. Waitlist — pink background, email form, ingredient illustrations
5. Footer — dark, minimal

Deployment: every push to `app01-demo` (the default branch) or `main` builds and publishes the site. Work on any other branch is not live until it is merged.

Supabase: waitlist table with RLS enabled. Anon key in .env.local (never commit).
PostHog: installed, two events (waitlist_form_viewed, waitlist_signup).

Still to do before launch:
- Og-image (1200x630px)
- Favicon
- Real Instagram link
- Real contact email (currently hello@apnao.app placeholder)
- PostHog key in .env.local
- Real Supabase end-to-end signup test
- Retake the three phone screens (`public/images/demo-pick`, `demo-swap`, `demo-cook`) if the demo changes
- The chana masala photo is large once, in the swap section. Don't add it to the hero again

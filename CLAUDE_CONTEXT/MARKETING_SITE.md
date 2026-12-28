# Apnao marketing site

Live at: https://mukhs106.github.io/apnao/
Demo at: /demo — do not modify demo code

Sections in order:
1. Hero — yellow background, headline, food photo + thali illustration, waitlist CTA
2. Swap section — dark background (#1A1208), three option tiles compared side by side, one sentence of context
3. How it works — near-white background, three steps, phone mockup
4. Waitlist — pink background, email form, success state
5. Footer — dark, minimal

Deployment: every push to `app01-demo` (the default branch) or `main` builds and publishes the site. Work on any other branch is not live until it is merged.

Supabase: waitlist table with RLS. Anon key in .env.local (never commit).
PostHog: installed, two events tracked (waitlist_form_viewed, waitlist_signup).

Still to do:
- Og-image (1200×630px)
- Favicon
- Real Instagram link
- Real contact email (currently hello@apnao.app placeholder)
- PostHog key added to .env.local
- Supabase real signup tested end-to-end
- Walkthrough feature section (after design is finalized)

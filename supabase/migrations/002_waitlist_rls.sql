-- Lets the public site add to the waitlist, and nothing else. With RLS on and no
-- select, update or delete policy, the public key can't read or change any row.
alter table waitlist enable row level security;

revoke all on waitlist from anon, authenticated;
grant insert (email, cooking_note) on waitlist to anon;

-- The form checks these limits too, but the public key can be used without the form.
create policy "Anyone can join the waitlist" on waitlist
  for insert to anon
  with check (
    char_length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    and (cooking_note is null or char_length(cooking_note) <= 500)
  );

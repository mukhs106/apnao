-- Enable RLS on this table after running this migration.
-- Add an insert-only policy for anon role: allow insert, deny select/update/delete.
create table waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  cooking_note text,
  created_at timestamptz default now()
);

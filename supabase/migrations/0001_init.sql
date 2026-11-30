-- Gram Awaaz server tables. Run once in the Supabase SQL editor.
-- The phone keeps the full meeting (and audio) locally in IndexedDB; the
-- server holds what other people need to see.

-- Sealed minutes for the public /verify page. Insert-only.
create table if not exists seals (
  code        text primary key,           -- GA-XXXX
  hash        text not null,              -- SHA-256 of the canonical payload
  payload     text not null,              -- canonical JSON that was sealed
  meeting_id  text not null,
  created_at  timestamptz not null default now()
);

-- "Kya aap aaye the?" checks, one row per person on the attendance list.
create table if not exists attendance_checks (
  token       text primary key,           -- in the /r/<token> link
  meeting_id  text not null,
  voter_id    text not null,
  name        text not null,
  phone       text not null,              -- E.164
  language    text not null,              -- e.g. mr-IN
  reply       text not null default 'none' check (reply in ('yes','no','none')),
  reply_text  text,
  updated_at  timestamptz not null default now()
);
create index if not exists attendance_checks_meeting on attendance_checks (meeting_id);
create index if not exists attendance_checks_phone on attendance_checks (phone, updated_at desc);

-- Text-only backup of each meeting (turns, decisions, flags inputs).
create table if not exists meetings (
  id          text primary key,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

-- Seals can never be changed or deleted, even by the app.
create or replace function seals_immutable() returns trigger language plpgsql as $$
begin
  raise exception 'seals are immutable';
end $$;
drop trigger if exists seals_no_update on seals;
create trigger seals_no_update before update or delete on seals
  for each row execute function seals_immutable();

-- The app talks to these tables only from the server with the service role
-- key, so lock them to everyone else.
alter table seals enable row level security;
alter table attendance_checks enable row level security;
alter table meetings enable row level security;

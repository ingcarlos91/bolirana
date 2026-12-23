-- create games and turns
--
-- The app has no sign-in: anyone who has the app URL can create games and
-- record scores (a deliberate product decision). The policies below are
-- therefore open to the anon role; the table constraints are the only guard
-- on what gets written.

create table public.games (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 80),
  target_score integer not null check (target_score between 1 and 1000000),
  -- [{ "name": "Equipo 1", "members": [{ "name": "Ana", "repeat": false }] }]
  teams        jsonb not null check (jsonb_typeof(teams) = 'array'),
  finished_at  timestamptz,
  created_at   timestamptz not null default now()
);

create table public.turns (
  id          uuid primary key default gen_random_uuid(),
  game_id     uuid not null references public.games (id) on delete cascade,
  team_index  integer not null check (team_index >= 0),
  player_name text not null check (char_length(player_name) between 1 and 40),
  points      integer not null check (points between 0 and 100000),
  created_at  timestamptz not null default now()
);
create index turns_game_idx on public.turns (game_id, created_at);

alter table public.games enable row level security;
alter table public.turns enable row level security;

create policy "games_select_all" on public.games for select
  to anon, authenticated using (true);
create policy "games_insert_all" on public.games for insert
  to anon, authenticated with check (true);
create policy "games_update_all" on public.games for update
  to anon, authenticated using (true) with check (true);
create policy "games_delete_all" on public.games for delete
  to anon, authenticated using (true);

create policy "turns_select_all" on public.turns for select
  to anon, authenticated using (true);
create policy "turns_insert_all" on public.turns for insert
  to anon, authenticated with check (true);
create policy "turns_delete_all" on public.turns for delete
  to anon, authenticated using (true);

grant select, insert, update, delete on public.games to anon, authenticated;
grant select, insert, delete on public.turns to anon, authenticated;

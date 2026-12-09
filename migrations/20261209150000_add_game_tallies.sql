-- Hits and misses per character of each finished game, to find the keys a profile finds hardest.
create table public.game_tallies (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  game_id    uuid not null references public.games (id) on delete cascade,
  char       text not null,
  hits       integer not null,
  misses     integer not null,
  constraint game_tallies_char_given check (char_length(char) between 1 and 4),
  constraint game_tallies_counts_valid check (hits >= 0 and misses >= 0),
  constraint game_tallies_char_once unique (game_id, char)
);

create index game_tallies_owner_idx on public.game_tallies (owner_id);
create index game_tallies_profile_idx on public.game_tallies (profile_id);

alter table public.game_tallies enable row level security;

create policy "game_tallies_select_own" on public.game_tallies for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "game_tallies_insert_own" on public.game_tallies for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "game_tallies_update_own" on public.game_tallies for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "game_tallies_delete_own" on public.game_tallies for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.game_tallies to authenticated;

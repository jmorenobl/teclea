-- Children's profiles and their games, one family per adult (owner_id).
create table public.profiles (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid(),
  alias      text not null
);

create index profiles_owner_idx on public.profiles (owner_id);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "profiles_insert_own" on public.profiles for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "profiles_update_own" on public.profiles for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "profiles_delete_own" on public.profiles for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.profiles to authenticated;

create table public.games (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid(),
  profile_id uuid not null
);

create index games_owner_idx on public.games (owner_id);
create index games_profile_idx on public.games (profile_id);

alter table public.games enable row level security;

create policy "games_select_own" on public.games for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "games_insert_own" on public.games for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "games_update_own" on public.games for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "games_delete_own" on public.games for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.games to authenticated;

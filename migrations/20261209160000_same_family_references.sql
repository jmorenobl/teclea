-- A game and its tallies belong to the same family as their profile, and a tally to the same
-- profile as its game. The single-column foreign keys only checked that the profile existed:
-- an adult could store rows of their own that pointed at another family's profile. Row level
-- security already hid them from that family; now the database refuses them.
alter table public.profiles add constraint profiles_id_owner_unique unique (id, owner_id);
alter table public.games add constraint games_id_profile_owner_unique unique (id, profile_id, owner_id);

alter table public.games drop constraint games_profile_fk;
alter table public.games add constraint games_profile_same_family_fk
  foreign key (profile_id, owner_id) references public.profiles (id, owner_id) on delete cascade;

alter table public.game_tallies drop constraint game_tallies_profile_id_fkey;
alter table public.game_tallies drop constraint game_tallies_game_id_fkey;
alter table public.game_tallies add constraint game_tallies_profile_same_family_fk
  foreign key (profile_id, owner_id) references public.profiles (id, owner_id) on delete cascade;
alter table public.game_tallies add constraint game_tallies_game_same_profile_fk
  foreign key (game_id, profile_id, owner_id) references public.games (id, profile_id, owner_id) on delete cascade;

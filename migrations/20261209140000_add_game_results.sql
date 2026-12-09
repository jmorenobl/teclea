-- What a finished game stores: its level, counts, day and instant. Stars and passed levels
-- are computed from the counts by the game logic, so they are not stored.
-- Constant defaults let rows written before this migration, if any, take the new columns;
-- they are dropped afterwards so every new game states its own values.
alter table public.games add column level text not null default '1-1';
alter table public.games add column hits integer not null default 0;
alter table public.games add column keystrokes integer not null default 0;
alter table public.games add column seconds integer not null default 0;
alter table public.games add column played_on date not null default current_date;
alter table public.games add column played_at timestamptz not null default now();

alter table public.games alter column level drop default;
alter table public.games alter column hits drop default;
alter table public.games alter column keystrokes drop default;
alter table public.games alter column seconds drop default;
alter table public.games alter column played_on drop default;
alter table public.games alter column played_at drop default;

alter table public.games add constraint games_level_given
  check (char_length(level) between 1 and 10);
alter table public.games add constraint games_counts_valid
  check (keystrokes >= 0 and hits >= 0 and hits <= keystrokes);
alter table public.games add constraint games_seconds_valid
  check (seconds >= 0);

-- Deleting a profile deletes its games.
alter table public.games add constraint games_profile_fk
  foreign key (profile_id) references public.profiles (id) on delete cascade;

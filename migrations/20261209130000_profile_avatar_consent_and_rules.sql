-- A profile's avatar, the adult's consent, its daily limit, and the rules of its data:
-- alias of 1 to 20 characters without surrounding spaces, unique in the family ignoring case,
-- avatar from the fixed set, consent with its text version, at most 6 profiles per family.
alter table public.profiles add column avatar text;
alter table public.profiles add column consent_version text;
alter table public.profiles add column consent_given_by text default auth.uid();
alter table public.profiles add column consent_given_at timestamptz default now();
alter table public.profiles add column daily_limit_minutes integer;
alter table public.profiles add column created_at timestamptz not null default now();

-- Rows written before this migration, if any: no avatar was chosen, the owner created them.
update public.profiles set avatar = 'zorro' where avatar is null;
update public.profiles set consent_version = 'anterior' where consent_version is null;
update public.profiles set consent_given_by = owner_id where consent_given_by is null;
update public.profiles set consent_given_at = now() where consent_given_at is null;

alter table public.profiles alter column avatar set not null;
alter table public.profiles alter column consent_version set not null;
alter table public.profiles alter column consent_given_by set not null;
alter table public.profiles alter column consent_given_at set not null;

alter table public.profiles add constraint profiles_alias_length
  check (char_length(alias) between 1 and 20);
alter table public.profiles add constraint profiles_alias_trimmed
  check (alias = btrim(alias));
alter table public.profiles add constraint profiles_avatar_known
  check (avatar in ('zorro', 'buho', 'gato', 'perro', 'oso', 'conejo', 'tortuga', 'delfin'));
alter table public.profiles add constraint profiles_consent_version_given
  check (char_length(btrim(consent_version)) > 0);
alter table public.profiles add constraint profiles_consent_by_owner
  check (consent_given_by = owner_id);
alter table public.profiles add constraint profiles_daily_limit_positive
  check (daily_limit_minutes is null or daily_limit_minutes > 0);

create unique index profiles_owner_alias_unique on public.profiles (owner_id, lower(alias));

-- At most 6 profiles per family. Runs as the caller; it counts the family's own rows.
create function public.profiles_enforce_limit() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  if (select count(*) from public.profiles where owner_id = new.owner_id) >= 6 then
    raise exception 'a family has at most 6 profiles' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke execute on function public.profiles_enforce_limit() from public;

create trigger profiles_limit before insert on public.profiles
  for each row execute function public.profiles_enforce_limit();

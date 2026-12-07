-- House Punishment Tracker: initial schema
-- NOT RUN YET. This is for review, and to apply once the Supabase project exists:
--   supabase link --project-ref <ref>  &&  supabase db push
--
-- Mirrors src/types/models.ts and the rules enforced in src/data/mockApi.ts.
-- Design: reads go through RLS-protected tables; anything that changes state in a
-- rule-heavy way goes through SECURITY DEFINER functions (RPCs) so the client can't cheat.

-- ============================================================
-- Types
-- ============================================================
create type public.house_role        as enum ('owner', 'admin', 'member');
create type public.member_status     as enum ('pending', 'active');
create type public.punishment_status as enum ('suggested', 'active', 'archived');
create type public.spin_status       as enum ('assigned', 'done_pending', 'confirmed');

-- ============================================================
-- Tables
-- ============================================================
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 30),
  created_at   timestamptz not null default now()
);

create table public.houses (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 40),
  invite_code text not null unique,
  created_by  uuid not null references public.profiles (id),
  created_at  timestamptz not null default now()
);

create table public.house_members (
  house_id  uuid not null references public.houses (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  role      public.house_role not null default 'member',
  status    public.member_status not null default 'pending',
  joined_at timestamptz not null default now(),
  primary key (house_id, user_id)
);
create unique index one_owner_per_house on public.house_members (house_id) where role = 'owner';
create index house_members_user_idx on public.house_members (user_id);

create table public.punishments (
  id          uuid primary key default gen_random_uuid(),
  house_id    uuid not null references public.houses (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 60),
  description text not null default '' check (char_length(description) <= 200),
  weight      int  not null default 1 check (weight between 1 and 10),
  status      public.punishment_status not null default 'suggested',
  created_by  uuid not null references public.profiles (id),
  approved_by uuid references public.profiles (id),
  created_at  timestamptz not null default now()
);
create index punishments_house_idx on public.punishments (house_id);

create table public.spins (
  id            uuid primary key default gen_random_uuid(),
  house_id      uuid not null references public.houses (id) on delete cascade,
  user_id       uuid not null references public.profiles (id),
  punishment_id uuid not null references public.punishments (id),
  status        public.spin_status not null default 'assigned',
  spun_at       timestamptz not null default now(),
  done_at       timestamptz,
  confirmed_by  uuid references public.profiles (id),
  confirmed_at  timestamptz,
  note          text
);
create index spins_house_idx on public.spins (house_id, spun_at desc);

-- ============================================================
-- Profile auto-creation on sign-up
-- ============================================================
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)), 30)
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Permission helpers (SECURITY DEFINER avoids RLS recursion on house_members)
-- ============================================================
create function public.my_role(p_house_id uuid) returns public.house_role
language sql stable security definer set search_path = public as $$
  select role from house_members
  where house_id = p_house_id and user_id = auth.uid() and status = 'active'
$$;

create function public.is_member(p_house_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role(p_house_id) is not null
$$;

create function public.is_admin(p_house_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role(p_house_id) in ('owner', 'admin'), false)
$$;

create function public.is_owner(p_house_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role(p_house_id) = 'owner', false)
$$;

-- Profiles of anyone who shares a house with me (including pending requests to my houses).
create function public.shares_house_with(p_user_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from house_members mine
    join house_members theirs on theirs.house_id = mine.house_id
    where mine.user_id = auth.uid() and mine.status = 'active' and theirs.user_id = p_user_id
  )
$$;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles      enable row level security;
alter table public.houses        enable row level security;
alter table public.house_members enable row level security;
alter table public.punishments   enable row level security;
alter table public.spins         enable row level security;

-- profiles
create policy "read own + housemates" on public.profiles for select
  using (id = auth.uid() or public.shares_house_with(id));
create policy "update own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- houses: members read. Writes only via RPC (create_house, regenerate_invite_code).
create policy "members read" on public.houses for select
  using (public.is_member(id) or exists (
    select 1 from public.house_members m where m.house_id = id and m.user_id = auth.uid()  -- pending: see name
  ));

-- house_members: members see the roster; you always see your own row (incl. pending).
create policy "read roster" on public.house_members for select
  using (user_id = auth.uid() or public.is_member(house_id));
-- Leaving: delete own row unless owner. Removal/approval/roles go through RPCs.
create policy "leave house" on public.house_members for delete
  using (user_id = auth.uid() and role <> 'owner');

-- punishments
create policy "members read" on public.punishments for select
  using (public.is_member(house_id));
create policy "members suggest" on public.punishments for insert
  with check (
    public.is_member(house_id) and created_by = auth.uid()
    and (status = 'suggested' or (status = 'active' and public.is_admin(house_id)))
  );
create policy "admins update" on public.punishments for update
  using (public.is_admin(house_id)) with check (public.is_admin(house_id));
create policy "admins delete suggestions" on public.punishments for delete
  using (public.is_admin(house_id) and status = 'suggested');

-- spins: read only. All writes via RPC (spin_wheel, mark_done, review_spin).
create policy "members read" on public.spins for select
  using (public.is_member(house_id));

-- ============================================================
-- RPCs
-- ============================================================
create function public.gen_invite_code() returns text
language plpgsql volatile as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.houses where invite_code = code);
  end loop;
  return code;
end $$;

create function public.create_house(p_name text) returns public.houses
language plpgsql security definer set search_path = public as $$
declare h houses;
begin
  if auth.uid() is null then raise exception 'You need to sign in first.'; end if;
  insert into houses (name, invite_code, created_by)
  values (trim(p_name), gen_invite_code(), auth.uid())
  returning * into h;
  insert into house_members (house_id, user_id, role, status) values (h.id, auth.uid(), 'owner', 'active');
  return h;
end $$;

create function public.regenerate_invite_code(p_house_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare code text;
begin
  if not is_admin(p_house_id) then raise exception 'Only admins can do that.'; end if;
  code := gen_invite_code();
  update houses set invite_code = code where id = p_house_id;
  return code;
end $$;

create function public.preview_invite(p_code text)
returns table (house_id uuid, house_name text)
language sql stable security definer set search_path = public as $$
  select id, name from houses where invite_code = upper(trim(p_code)) and auth.uid() is not null
$$;

create function public.request_join(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare h_id uuid; existing member_status;
begin
  if auth.uid() is null then raise exception 'You need to sign in first.'; end if;
  select id into h_id from houses where invite_code = upper(trim(p_code));
  if h_id is null then raise exception 'That invite code is not valid.'; end if;
  select status into existing from house_members where house_id = h_id and user_id = auth.uid();
  if existing = 'active'  then raise exception 'You''re already in this house.'; end if;
  if existing = 'pending' then raise exception 'Your request is already waiting for approval.'; end if;
  insert into house_members (house_id, user_id, role, status) values (h_id, auth.uid(), 'member', 'pending');
  return h_id;
end $$;

create function public.review_join(p_house_id uuid, p_user_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin(p_house_id) then raise exception 'Only admins can do that.'; end if;
  if p_approve then
    update house_members set status = 'active', joined_at = now()
    where house_id = p_house_id and user_id = p_user_id and status = 'pending';
  else
    delete from house_members where house_id = p_house_id and user_id = p_user_id and status = 'pending';
  end if;
  if not found then raise exception 'No pending request from that user.'; end if;
end $$;

create function public.set_role(p_house_id uuid, p_user_id uuid, p_role public.house_role) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner(p_house_id) then raise exception 'Only the house owner can change roles.'; end if;
  if p_role = 'owner' then raise exception 'Ownership cannot be transferred here.'; end if;
  update house_members set role = p_role
  where house_id = p_house_id and user_id = p_user_id and status = 'active' and role <> 'owner';
  if not found then raise exception 'That person is not an active, non-owner member.'; end if;
end $$;

create function public.remove_member(p_house_id uuid, p_user_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare target_role house_role; mine house_role := my_role(p_house_id);
begin
  select role into target_role from house_members where house_id = p_house_id and user_id = p_user_id;
  if target_role is null then raise exception 'That person is not in this house.'; end if;
  if mine is null or mine = 'member' or p_user_id = auth.uid() or target_role = 'owner'
     or (target_role = 'admin' and mine <> 'owner') then
    raise exception 'You can''t remove that person.';
  end if;
  delete from house_members where house_id = p_house_id and user_id = p_user_id;
end $$;

-- The result is chosen HERE, never on the client.
create function public.spin_wheel(p_house_id uuid) returns public.spins
language plpgsql security definer set search_path = public as $$
declare
  total int;
  r numeric;
  picked uuid;
  s spins;
begin
  if not is_member(p_house_id) then raise exception 'You''re not a member of this house.'; end if;

  select sum(weight) into total from punishments where house_id = p_house_id and status = 'active';
  if total is null then raise exception 'The wheel is empty. Add some punishments first.'; end if;

  -- Weighted pick: walk the running total until we pass r.
  r := random() * total;
  select id into picked from (
    select id, sum(weight) over (order by id) as running
    from punishments where house_id = p_house_id and status = 'active'
  ) t where running > r order by running limit 1;

  insert into spins (house_id, user_id, punishment_id) values (p_house_id, auth.uid(), picked)
  returning * into s;
  return s;
end $$;

create function public.mark_done(p_spin_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update spins set status = 'done_pending', done_at = now(), note = null
  where id = p_spin_id and user_id = auth.uid() and status = 'assigned' and is_member(house_id);
  if not found then raise exception 'That punishment is not open, or not yours.'; end if;
end $$;

create function public.review_spin(p_spin_id uuid, p_approve boolean, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare h_id uuid;
begin
  select house_id into h_id from spins where id = p_spin_id and status = 'done_pending';
  if h_id is null then raise exception 'That punishment is not waiting for confirmation.'; end if;
  if not is_admin(h_id) then raise exception 'Only admins can do that.'; end if;
  if p_approve then
    update spins set status = 'confirmed', confirmed_by = auth.uid(), confirmed_at = now() where id = p_spin_id;
  else
    update spins set status = 'assigned', done_at = null,
      note = coalesce(nullif(trim(p_note), ''), 'Rejected by an admin. Do it properly!')
    where id = p_spin_id;
  end if;
end $$;

-- ============================================================
-- Realtime: push changes to open clients
-- ============================================================
alter publication supabase_realtime add table public.spins, public.punishments, public.house_members;

-- ============================================================
-- Wanted posters: custom text on each person's bounty-board poster (per house)
-- ============================================================
alter table public.house_members add column poster jsonb;

-- Any active member can edit anyone's poster. Pass null to reset to the defaults.
create function public.update_poster(p_house_id uuid, p_user_id uuid, p_poster jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_member(p_house_id) then raise exception 'You''re not a member of this house.'; end if;
  if p_poster is not null and (
       char_length(coalesce(p_poster ->> 'name', ''))    > 40
    or char_length(coalesce(p_poster ->> 'alias', ''))   > 40
    or char_length(coalesce(p_poster ->> 'tagline', '')) > 30
    or char_length(coalesce(p_poster ->> 'crime', ''))   > 200
    or char_length(coalesce(p_poster ->> 'footer', ''))  > 80
  ) then
    raise exception 'Poster text is too long.';
  end if;
  update house_members set poster = case when p_poster is null then null else jsonb_build_object(
    'name',    trim(coalesce(p_poster ->> 'name', '')),
    'alias',   trim(coalesce(p_poster ->> 'alias', '')),
    'tagline', trim(coalesce(p_poster ->> 'tagline', '')),
    'crime',   trim(coalesce(p_poster ->> 'crime', '')),
    'footer',  trim(coalesce(p_poster ->> 'footer', ''))
  ) end
  where house_id = p_house_id and user_id = p_user_id and status = 'active';
  if not found then raise exception 'That person is not an active member.'; end if;
end $$;

-- ============================================================
-- Wanted-poster photos (per person, per house)
-- Upload files to a Storage bucket named 'poster-photos' under '<house_id>/<user_id>.jpg',
-- then save the public URL here.
-- ============================================================
alter table public.house_members add column photo_url text;

-- You can set your own photo; admins can set anyone's.
create function public.set_member_photo(p_house_id uuid, p_user_id uuid, p_photo_url text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (is_member(p_house_id) and (p_user_id = auth.uid() or is_admin(p_house_id))) then
    raise exception 'You can only change your own photo.';
  end if;
  update house_members set photo_url = p_photo_url
  where house_id = p_house_id and user_id = p_user_id and status = 'active';
  if not found then raise exception 'That person is not an active member.'; end if;
end $$;

-- ============================================================
-- Rerolls: one per spin, only by the spinner, only before it's done
-- ============================================================
alter table public.spins add column rerolled_from uuid references public.punishments (id);

create function public.reroll_spin(p_spin_id uuid) returns public.spins
language plpgsql security definer set search_path = public as $$
declare
  s spins;
  total int;
  r numeric;
  picked uuid;
begin
  select * into s from spins where id = p_spin_id;
  if s.id is null or not is_member(s.house_id) then raise exception 'Spin not found.'; end if;
  if s.user_id <> auth.uid() then raise exception 'You can only reroll your own punishments.'; end if;
  if s.status <> 'assigned' then raise exception 'You can only reroll a punishment you haven''t done yet.'; end if;
  if s.rerolled_from is not null then raise exception 'You''ve already used your reroll on this one.'; end if;

  -- Weighted pick, excluding the current punishment when there's anything else on the wheel.
  create temp table if not exists _candidates (id uuid, weight int) on commit drop;
  truncate _candidates;
  insert into _candidates
    select id, weight from punishments
    where house_id = s.house_id and status = 'active' and id <> s.punishment_id;
  if not exists (select 1 from _candidates) then
    insert into _candidates select id, weight from punishments where id = s.punishment_id and status = 'active';
  end if;
  select sum(weight) into total from _candidates;
  if total is null then raise exception 'The wheel is empty.'; end if;

  r := random() * total;
  select id into picked from (
    select id, sum(weight) over (order by id) as running from _candidates
  ) t where running > r order by running limit 1;

  update spins set rerolled_from = punishment_id, punishment_id = picked, spun_at = now(), note = null
  where id = p_spin_id
  returning * into s;
  return s;
end $$;

-- Абая Гарден — анхны схем. Бичсэн: abay-garden-45. Apply/цааш хөгжүүлэх: abay-garden-67.
-- Гэрээ: src/types/index.ts (camelCase ↔ snake_case хөрвүүлэлтийг API давхарга хийнэ).

create extension if not exists pgcrypto;

-- Үйлчилгээ ------------------------------------------------------------------
create table public.services (
  id         text primary key check (id in ('spray','self','mow','tree')),
  title      text not null,
  note       text not null default '',
  price_mnt  integer check (price_mnt is null or price_mnt >= 0),
  sort       integer not null default 0,
  active     boolean not null default true
);

-- Цагийн хуваарь -------------------------------------------------------------
create table public.time_slots (
  id         text primary key,
  label      text not null,
  start_time time not null,
  end_time   time not null check (end_time > start_time),
  capacity   integer not null default 3 check (capacity >= 0),
  sort       integer not null default 0
);

-- Ерөнхий тохиргоо (улирал г.м) ------------------------------------------------
create table public.settings (
  key   text primary key,
  value jsonb not null
);

-- Хаасан өдөр ----------------------------------------------------------------
create table public.blocked_dates (
  date   date primary key,
  reason text
);

-- Захиалга -------------------------------------------------------------------
create table public.bookings (
  id          uuid primary key default gen_random_uuid(),
  service_id  text not null references public.services(id),
  date        date not null,
  slot_id     text not null references public.time_slots(id),
  name        text not null check (char_length(name) between 2 and 80),
  phone       text not null check (phone ~ '^[5-9][0-9]{7}$'),
  district    text not null,
  area_m2     integer check (area_m2 is null or area_m2 > 0),
  note        text,
  status      text not null default 'new' check (status in ('new','confirmed','done','cancelled')),
  created_at  timestamptz not null default now()
);
create index bookings_date_slot_idx on public.bookings (date, slot_id) where status <> 'cancelled';
create index bookings_created_idx on public.bookings (created_at desc);

-- Админ хэрэглэгч -------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Сул зай: өдөр × цаг бүрийн үлдэгдэл ----------------------------------------
-- status: closed (улирлын гадна / хаасан), full, few (нийт үлдсэн ≤ 3), open
create or replace function public.get_availability(p_from date, p_to date)
returns table (date date, slot_id text, label text, remaining integer, day_closed boolean)
language sql stable security definer set search_path = public as $$
  with season as (
    select (value->>'start_md')::int as s, (value->>'end_md')::int as e
    from settings where key = 'season'
  ),
  days as (
    select d::date as date from generate_series(p_from, p_to, interval '1 day') d
  ),
  used as (
    select b.date, b.slot_id, count(*)::int as n
    from bookings b
    where b.date between p_from and p_to and b.status <> 'cancelled'
    group by b.date, b.slot_id
  )
  select
    d.date,
    t.id,
    t.label,
    greatest(t.capacity - coalesce(u.n, 0), 0) as remaining,
    (
      exists (select 1 from blocked_dates bd where bd.date = d.date)
      or (extract(month from d.date) * 100 + extract(day from d.date))::int
         not between (select s from season) and (select e from season)
    ) as day_closed
  from days d
  cross join time_slots t
  left join used u on u.date = d.date and u.slot_id = t.id
  order by d.date, t.sort;
$$;

-- Захиалга үүсгэх (давхар захиалгаас хамгаалсан) ------------------------------
-- Алдаа: 'day_closed', 'slot_full' гэсэн message-тэй exception шиднэ.
create or replace function public.create_booking(
  p_service_id text, p_date date, p_slot_id text, p_name text, p_phone text,
  p_district text, p_area_m2 integer, p_note text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_capacity int;
  v_used int;
  v_closed boolean;
  v_id uuid;
begin
  -- Нэг өдөр-цагт зэрэг ирсэн хүсэлтүүдийг дараалуулна
  perform pg_advisory_xact_lock(hashtext(p_date::text || p_slot_id));

  select day_closed into v_closed from get_availability(p_date, p_date) where slot_id = p_slot_id;
  if v_closed is null then raise exception 'slot_not_found'; end if;
  if v_closed then raise exception 'day_closed'; end if;

  select capacity into v_capacity from time_slots where id = p_slot_id;
  select count(*) into v_used from bookings
    where date = p_date and slot_id = p_slot_id and status <> 'cancelled';
  if v_used >= v_capacity then raise exception 'slot_full'; end if;

  insert into bookings (service_id, date, slot_id, name, phone, district, area_m2, note)
  values (p_service_id, p_date, p_slot_id, p_name, p_phone, p_district, p_area_m2, p_note)
  returning id into v_id;
  return v_id;
end;
$$;

-- RLS ------------------------------------------------------------------------
alter table public.services      enable row level security;
alter table public.time_slots    enable row level security;
alter table public.settings      enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.bookings      enable row level security;
alter table public.admins        enable row level security;

-- Нийтэд уншигдана
create policy "services read"   on public.services   for select using (true);
create policy "slots read"      on public.time_slots for select using (true);
create policy "settings read"   on public.settings   for select using (true);
create policy "blocked read"    on public.blocked_dates for select using (true);

-- Админ бүрэн эрхтэй
create policy "services admin"  on public.services      for all using (public.is_admin()) with check (public.is_admin());
create policy "slots admin"     on public.time_slots    for all using (public.is_admin()) with check (public.is_admin());
create policy "settings admin"  on public.settings      for all using (public.is_admin()) with check (public.is_admin());
create policy "blocked admin"   on public.blocked_dates for all using (public.is_admin()) with check (public.is_admin());
create policy "bookings admin"  on public.bookings      for all using (public.is_admin()) with check (public.is_admin());
create policy "admins self"     on public.admins        for select using (user_id = auth.uid());

-- Захиалга нийтээс шууд бичигдэхгүй: зөвхөн /api/bookings (service role) → create_booking().
revoke execute on function public.create_booking(text, date, text, text, text, text, integer, text) from public, anon, authenticated;

-- Онлайн төлбөр (Moni, PocketZero) + хорооны бүсчлэл + баг.
-- Одоо байгаа захиалгыг өөрчлөхгүй: payment_status default 'none' (хуучин урсгал, цаг эзэлнэ).

alter table public.bookings
  add column if not exists khoroo int,
  add column if not exists zone int,
  add column if not exists crew text,
  add column if not exists sprays smallint,
  add column if not exists quantity int,
  add column if not exists amount_mnt int,
  add column if not exists payment_status text not null default 'none',
  add column if not exists payment_provider text,
  add column if not exists payment_invoice_id text,
  add column if not exists hold_until timestamptz,
  add column if not exists paid_at timestamptz;

alter table public.bookings drop constraint if exists bookings_payment_status_check;
alter table public.bookings add constraint bookings_payment_status_check
  check (payment_status in ('none', 'pending', 'paid', 'failed', 'expired', 'refunded'));

create index if not exists bookings_payment_status_idx on public.bookings (payment_status);
create index if not exists bookings_zone_idx on public.bookings (zone);

-- Төлбөрийн лог (зөвхөн service role: RLS асаалттай, policy байхгүй)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  provider text not null,
  invoice_id text not null,
  amount_mnt int not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, invoice_id)
);
create index if not exists payments_booking_idx on public.payments (booking_id);
alter table public.payments enable row level security;
revoke all on public.payments from public, anon, authenticated;
grant all on public.payments to service_role;

-- Цаг эзэлдэг захиалга: цуцлаагүй, мөн (төлбөргүй/төлсөн) эсвэл (хугацаа дуусаагүй pending)
-- get_availability: ижил дүрэм
create or replace function public.get_availability(p_from date, p_to date, p_service_id text default null)
returns table(date date, slot_id text, label text, remaining integer, day_closed boolean)
language plpgsql stable security definer set search_path to 'public'
as $function$
declare
  v_today date := (now() at time zone 'Asia/Ulaanbaatar')::date;
  v_s int;
  v_e int;
begin
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 366 then
    raise exception 'invalid_range';
  end if;

  if p_service_id is not null then
    select sv.season_start_md, sv.season_end_md into v_s, v_e from services sv where sv.id = p_service_id;
  end if;
  if v_s is null or v_e is null then
    select (s.value->>'start_md')::int, (s.value->>'end_md')::int into v_s, v_e from settings s where s.key = 'season';
  end if;

  return query
  with days as (
    select d::date as date from generate_series(p_from, p_to, interval '1 day') d
  ),
  used as (
    select b.date, b.slot_id, count(*)::int as n
    from bookings b
    where b.date between p_from and p_to and b.status <> 'cancelled'
      and (b.payment_status in ('none', 'paid')
           or (b.payment_status = 'pending' and b.hold_until > now()))
    group by b.date, b.slot_id
  )
  select
    d.date,
    t.id,
    t.label,
    greatest(t.capacity - coalesce(u.n, 0), 0)::int,
    (
      d.date < v_today
      or exists (select 1 from blocked_dates bd where bd.date = d.date)
      or (extract(month from d.date) * 100 + extract(day from d.date))::int not between v_s and v_e
    )
  from days d
  cross join time_slots t
  left join used u on u.date = d.date and u.slot_id = t.id
  order by d.date, t.sort;
end;
$function$;

revoke all on function public.get_availability(date, date, text) from public, anon, authenticated;
grant execute on function public.get_availability(date, date, text) to service_role;

-- create_booking: шинэ параметрүүд (бүгд default-той → хуучин дуудлага ажиллана)
drop function if exists public.create_booking(text, date, text, text, text, text, integer, text, text);

create or replace function public.create_booking(
  p_service_id text, p_date date, p_slot_id text, p_name text, p_phone text,
  p_district text, p_area_m2 integer, p_note text, p_region text default null,
  p_khoroo integer default null, p_zone integer default null, p_sprays integer default null,
  p_quantity integer default null, p_amount_mnt integer default null,
  p_payment_status text default 'none', p_payment_provider text default null,
  p_hold_until timestamptz default null)
returns uuid
language plpgsql security definer set search_path to 'public'
as $function$
declare
  v_capacity int;
  v_used int;
  v_closed boolean;
  v_active boolean;
  v_id uuid;
begin
  if p_payment_status not in ('none', 'pending') then raise exception 'invalid_payment_status'; end if;
  if p_payment_status = 'pending' and p_hold_until is null then raise exception 'invalid_payment_status'; end if;

  perform pg_advisory_xact_lock(hashtext(p_date::text || p_slot_id));

  select active into v_active from services where id = p_service_id;
  if v_active is null or not v_active then raise exception 'day_closed'; end if;

  select day_closed into v_closed from get_availability(p_date, p_date, p_service_id) where slot_id = p_slot_id;
  if v_closed is null then raise exception 'slot_not_found'; end if;
  if v_closed then raise exception 'day_closed'; end if;

  select capacity into v_capacity from time_slots where id = p_slot_id;
  select count(*) into v_used from bookings
    where date = p_date and slot_id = p_slot_id and status <> 'cancelled'
      and (payment_status in ('none', 'paid')
           or (payment_status = 'pending' and hold_until > now()));
  if v_used >= v_capacity then raise exception 'slot_full'; end if;

  insert into bookings (service_id, date, slot_id, name, phone, district, area_m2, note, region,
                        khoroo, zone, sprays, quantity, amount_mnt, payment_status, payment_provider, hold_until)
  values (p_service_id, p_date, p_slot_id, p_name, p_phone, p_district, p_area_m2, p_note, p_region,
          p_khoroo, p_zone, p_sprays, p_quantity, p_amount_mnt, p_payment_status, p_payment_provider, p_hold_until)
  returning id into v_id;
  return v_id;
end;
$function$;

revoke all on function public.create_booking(text, date, text, text, text, text, integer, text, text, integer, integer, integer, integer, integer, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.create_booking(text, date, text, text, text, text, integer, text, text, integer, integer, integer, integer, integer, text, text, timestamptz) to service_role;

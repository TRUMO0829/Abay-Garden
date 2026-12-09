-- Үйлчилгээ бүрийн захиалгын хугацаа + "Зүлэг тарих"-ыг "Хадах"-аас салгах. Бичсэн: abay-garden-website-architecture.
-- season_*_md = сар*100 + өдөр (жишээ 5/25 → 525). NULL бол settings.season (ерөнхий улирал) ашиглана.

-- 1) Үйлчилгээний ID-д 'lawn' нэмэх
do $$
declare c text;
begin
  select conname into c from pg_constraint
   where conrelid = 'public.services'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%spray%';
  if c is not null then execute format('alter table public.services drop constraint %I', c); end if;
end $$;
alter table public.services
  add constraint services_id_check check (id in ('spray', 'self', 'mow', 'lawn', 'tree'));

-- 2) Үйлчилгээ бүрийн улирал
alter table public.services
  add column if not exists season_start_md int,
  add column if not exists season_end_md int;
alter table public.services
  add constraint services_season_check check (
    (season_start_md is null and season_end_md is null)
    or (season_start_md between 101 and 1231 and season_end_md between 101 and 1231
        and season_start_md % 100 between 1 and 31 and season_end_md % 100 between 1 and 31
        and season_start_md <= season_end_md)
  );

update public.services set season_start_md = 525, season_end_md = 910 where id = 'spray';
update public.services set season_start_md = 501, season_end_md = 930 where id = 'self';
update public.services set title = 'Хадах', season_start_md = 501, season_end_md = 930 where id = 'mow';
update public.services set season_start_md = 501, season_end_md = 930, sort = 5 where id = 'tree';
insert into public.services (id, title, note, price_mnt, sort, active, season_start_md, season_end_md)
values ('lawn', 'Зүлэг тарих', 'Талбайгаар үнэлнэ', null, 4, true, 515, 720)
on conflict (id) do update set season_start_md = excluded.season_start_md, season_end_md = excluded.season_end_md;

-- 3) get_availability: үйлчилгээ өгвөл тухайн үйлчилгээний улирлаар хаана
drop function if exists public.get_availability(date, date);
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

-- 4) create_booking: тухайн үйлчилгээний улирлаар шалгана; идэвхгүй үйлчилгээг хүлээж авахгүй
create or replace function public.create_booking(
  p_service_id text, p_date date, p_slot_id text, p_name text, p_phone text,
  p_district text, p_area_m2 integer, p_note text)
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
  perform pg_advisory_xact_lock(hashtext(p_date::text || p_slot_id));

  select active into v_active from services where id = p_service_id;
  if v_active is null or not v_active then raise exception 'day_closed'; end if;

  select day_closed into v_closed from get_availability(p_date, p_date, p_service_id) where slot_id = p_slot_id;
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
$function$;

revoke all on function public.create_booking(text, date, text, text, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.create_booking(text, date, text, text, text, text, integer, text) to service_role;

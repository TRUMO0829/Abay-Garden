-- Захиалгын хаягт дүүрэг/аймаг (CMS booking.regions[].name). Хуучин мөрүүдэд NULL.
alter table public.bookings add column if not exists region text;

-- create_booking: p_region нэмэв (сүүлийн, default null → хуучин 8 аргументтай дуудлага ажиллана).
-- Хуучин 8 аргументтай overload-ийг устгана (давхардал/ambiguity гаргахгүйн тулд).
drop function if exists public.create_booking(text, date, text, text, text, text, integer, text);

create or replace function public.create_booking(
  p_service_id text, p_date date, p_slot_id text, p_name text, p_phone text,
  p_district text, p_area_m2 integer, p_note text, p_region text default null)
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

  insert into bookings (service_id, date, slot_id, name, phone, district, area_m2, note, region)
  values (p_service_id, p_date, p_slot_id, p_name, p_phone, p_district, p_area_m2, p_note, p_region)
  returning id into v_id;
  return v_id;
end;
$function$;

revoke all on function public.create_booking(text, date, text, text, text, text, integer, text, text) from public, anon, authenticated;
grant execute on function public.create_booking(text, date, text, text, text, text, integer, text, text) to service_role;

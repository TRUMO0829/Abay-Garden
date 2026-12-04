-- Абая Гарден — өнгөрсөн өдрийг (Улаанбаатарын цагаар) хаалттай гэж тооцно (abay-garden-67).
-- create_booking нь get_availability-гийн day_closed-ийг ашигладаг тул өнгөрсөн өдөрт захиалга орохгүй.
create or replace function public.get_availability(p_from date, p_to date)
returns table (date date, slot_id text, label text, remaining integer, day_closed boolean)
language plpgsql stable security definer set search_path = public as $$
declare
  v_today date := (now() at time zone 'Asia/Ulaanbaatar')::date;
begin
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 366 then
    raise exception 'invalid_range';
  end if;
  return query
  with season as (
    select (s.value->>'start_md')::int as s, (s.value->>'end_md')::int as e
    from settings s where s.key = 'season'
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
    greatest(t.capacity - coalesce(u.n, 0), 0)::int,
    (
      d.date < v_today
      or exists (select 1 from blocked_dates bd where bd.date = d.date)
      or (extract(month from d.date) * 100 + extract(day from d.date))::int
         not between (select se.s from season se) and (select se.e from season se)
    )
  from days d
  cross join time_slots t
  left join used u on u.date = d.date and u.slot_id = t.id
  order by d.date, t.sort;
end;
$$;
revoke execute on function public.get_availability(date, date) from public, anon, authenticated;
grant execute on function public.get_availability(date, date) to service_role;

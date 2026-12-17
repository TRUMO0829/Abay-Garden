-- Шинэ үйлчилгээ: «Өвсний хаягдал зөөвөрлөх» (id = haul), талбайгаар (м²) захиална.
-- 1 ачилт = 0.07 га (700 м²) = 120,000₮ — үнийн дүрэм CMS `booking.priceRules`-д (энд үнэ хадгалахгүй).
alter table public.services drop constraint if exists services_id_check;
alter table public.services
  add constraint services_id_check check (id in ('spray', 'self', 'mow', 'lawn', 'tree', 'pest', 'haul'));

insert into public.services (id, title, note, price_mnt, sort, season_start_md, season_end_md, active)
values ('haul', 'Өвсний хаягдал зөөвөрлөх', '1 ачилт (0.07 га) — 120,000₮', null, 7, 501, 930, true)
on conflict (id) do nothing;

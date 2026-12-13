-- Шинэ үйлчилгээ: «Модны шавжны бодис цацалт» (id = pest), модны тоогоор (ширхэг) үнэлнэ.
alter table public.services drop constraint if exists services_id_check;
alter table public.services
  add constraint services_id_check check (id in ('spray', 'self', 'mow', 'lawn', 'tree', 'pest'));

insert into public.services (id, title, note, price_mnt, sort, season_start_md, season_end_md, active)
values ('pest', 'Модны шавжны бодис цацалт', 'Модны тоогоор үнэлнэ', null, 6, 501, 930, true)
on conflict (id) do nothing;

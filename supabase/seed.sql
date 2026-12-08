-- src/lib/content.ts-ийн bookingServices, timeSlots, season-тэй ижил байх ёстой.
insert into public.services (id, title, note, price_mnt, sort) values
  ('spray', 'Бодис цацуулах',            'Манай баг цацна · 2 удаа', 220000, 1),
  ('self',  'Бодис авах (өөрөө цацах)',  '2 удаагийн бодис',         132000, 2),
  ('mow',   'Хадах, зүлэг тарих',        'Талбайгаар үнэлнэ',        null,   3),
  ('tree',  'Мод засах',                 'Модны тоогоор үнэлнэ',     null,   4)
on conflict (id) do update set title = excluded.title, note = excluded.note, price_mnt = excluded.price_mnt, sort = excluded.sort;

insert into public.time_slots (id, label, start_time, end_time, capacity, sort) values
  ('s0911', '09:00 – 10:00', '09:00', '10:00', 3, 1),
  ('s1030', '10:30 – 11:30', '10:30', '11:30', 3, 2),
  ('s1200', '12:00 – 13:00', '12:00', '13:00', 3, 3),
  ('s1330', '13:30 – 14:30', '13:30', '14:30', 3, 4),
  ('s1500', '15:00 – 16:00', '15:00', '16:00', 3, 5),
  ('s1630', '16:30 – 17:30', '16:30', '17:30', 3, 6)
on conflict (id) do nothing;

-- Цацалтын улирал 5/25 – 9/10 (MMDD тоогоор)
insert into public.settings (key, value) values
  ('season', '{"start_md": 525, "end_md": 910}')
on conflict (key) do update set value = excluded.value;

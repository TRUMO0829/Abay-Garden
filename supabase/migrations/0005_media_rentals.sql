-- Зураг/баримт бичиг (галерей, лабораторийн тайлан) + түрээсийн хүсэлт. Бичсэн: abay-garden-website-architecture.
-- Нэр: `site_media` хүснэгт өөр сайтынх тул `cms_media`; bucket `abay-media`.

-- 1) Медиа ---------------------------------------------------------------
create table if not exists public.cms_media (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('photo', 'document')),
  title       text not null check (char_length(title) between 1 and 160),
  caption     text check (char_length(caption) <= 500),
  -- storage.objects доторх зам (bucket `abay-media`), жишээ: photo/2026/abc.jpg
  path        text not null unique,
  sort        int  not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists cms_media_kind_sort on public.cms_media (kind, sort, created_at desc);

alter table public.cms_media enable row level security;
create policy "cms_media public read" on public.cms_media for select using (true);
create policy "cms_media admin write" on public.cms_media for all
  using (private.is_admin()) with check (private.is_admin());

-- Storage bucket: нийтэд уншигдана, зөвхөн админ бичнэ. 10 MB, зураг + PDF.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('abay-media', 'abay-media', true, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy "abay-media admin insert" on storage.objects for insert
  with check (bucket_id = 'abay-media' and private.is_admin());
create policy "abay-media admin update" on storage.objects for update
  using (bucket_id = 'abay-media' and private.is_admin());
create policy "abay-media admin delete" on storage.objects for delete
  using (bucket_id = 'abay-media' and private.is_admin());

-- 2) Түрээсийн хүсэлт ------------------------------------------------------
create table if not exists public.rental_requests (
  id          uuid primary key default gen_random_uuid(),
  item        text not null check (char_length(item) between 1 and 100),
  date        date not null,
  days        int  not null check (days between 1 and 30),
  name        text not null check (char_length(name) between 2 and 80),
  phone       text not null check (phone ~ '^[5-9][0-9]{7}$'),
  note        text check (char_length(note) <= 1000),
  status      text not null default 'new' check (status in ('new', 'confirmed', 'done', 'cancelled')),
  created_at  timestamptz not null default now()
);
create index if not exists rental_requests_created on public.rental_requests (created_at desc);

alter table public.rental_requests enable row level security;
-- Нийтийн бичилт API (service role)-ээр л явна; уншиж/засах зөвхөн админ.
create policy "rental admin" on public.rental_requests for all
  using (private.is_admin()) with check (private.is_admin());

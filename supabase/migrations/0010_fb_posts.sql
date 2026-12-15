-- Фэйсбүүк хуудасны зурагтай постууд (sync-ээр татаж, сайтад харуулна).
-- Зургийг bucket `abay-media`-ийн fb/ хавтаст хуулна: fbcdn URL-ийн хугацаа дуусдаг.

create table if not exists public.fb_posts (
  id             uuid primary key default gen_random_uuid(),
  fb_post_id     text not null unique,
  message        text check (char_length(message) <= 5000),
  permalink_url  text not null,
  -- storage.objects доторх зам (bucket `abay-media`): fb/<id>.jpg|png|webp
  image_path     text not null unique,
  created_time   timestamptz not null,
  -- админ сайтаас нуусан
  hidden         boolean not null default false,
  synced_at      timestamptz not null default now()
);
create index if not exists fb_posts_hidden_created on public.fb_posts (hidden, created_time desc);

alter table public.fb_posts enable row level security;
-- Нийтэд зөвхөн нуугаагүй пост уншигдана; бичих нь админ эсвэл service role (sync).
create policy "fb_posts public read" on public.fb_posts for select using (hidden = false);
create policy "fb_posts admin all" on public.fb_posts for all
  using (private.is_admin()) with check (private.is_admin());

-- CMS: админаас засагдах сайтын текст. Бичсэн: abay-garden-website-architecture.
-- Нэр: `site_content` гэдэг хүснэгт энэ төсөлд өөр сайтынх байгаа тул `cms_content` гэж нэрлэв.
-- Хэсэг бүр нэг мөр: key = src/lib/cms/schema.ts-ийн хэсгийн нэр, data = jsonb. Мөр байхгүй бол анхдагч утга.

create table if not exists public.cms_content (
  key        text primary key check (key ~ '^[a-z][a-zA-Z0-9]{0,40}$'),
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table public.cms_content enable row level security;

-- Сайт service role-оор уншдаг; админ (Supabase Auth + admins) уншиж/бичиж болно.
create policy "cms admin" on public.cms_content
  for all using (private.is_admin()) with check (private.is_admin());

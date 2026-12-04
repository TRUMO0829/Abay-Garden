# Supabase — Абая Гарден (эзэмшигч: abay-garden-67)

Төсөл: `rrnabrxuugxqpicvldus` (ap-northeast-1). Энэ төсөлд өөр сайтын хүснэгтүүд (accounts, admin_users, site_content …) бас байгаа — тэдгээрт хүрэхгүй.

## Migration (apply хийсэн)
1. `0001_init.sql` — схем, RPC, RLS
2. `0002_hardening.sql` — `is_admin()` → `private` схем (REST-ээр ил гарахгүй); `get_availability` зөвхөн service role, хугацаа ≤ 366 хоног
3. `0003_past_days_closed.sql` — өнгөрсөн өдөр (УБ цагаар) `day_closed`
4. `seed.sql` — services, time_slots, season

## .env.local
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable) бөглөгдсөн.
`SUPABASE_SERVICE_ROLE_KEY` — Dashboard → Project Settings → API Keys → `service_role` (эсвэл `sb_secret_…`) хуулж тавина.
Үүнгүй бол `/api/*` mock руу шилжинэ (хариуны толгойд `X-Data-Source: mock`).

## Админ хэрэглэгч үүсгэх
1. Dashboard → Authentication → Users → **Add user** → *Create new user*: и-мэйл + нууц үг, **Auto Confirm User** чагтална.
2. SQL Editor-т:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```
3. `/admin/login`-оор нэвтэрнэ.

Эрх хасах: `delete from public.admins where user_id = (select id from auth.users where email = '…');`
Нийтийн бүртгэлийг (sign up) Authentication → Sign In / Providers → Email-д **Allow new users to sign up**-ийг унтраавал зүгээр — админ эрх нь `admins` хүснэгтээр хамгаалагдсан ч илүү хамгаалалт болно. (Энэ төслийн өөр сайт Supabase Auth ашигладаггүй — өөрийн `accounts` хүснэгттэй.)

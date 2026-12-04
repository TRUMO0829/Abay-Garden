# Абая Гарден вебсайт

Шарилж устгалын компани (Абая Гарден ХХК)-ийн танилцуулга + онлайн захиалгын сайт. Хэрэглэгч монголоор ярьдаг — монголоор хариулна. Сайтын бүх текст монгол.

**Ажил эхлэхээс өмнө унш:** `docs/ARCHITECTURE.md` (бүтэц, гэрээ, файл эзэмшил), `research/company-info.md` (баримт), дизайн https://claude.ai/artifact/8nA2xAzj49ZWeBTjHN1dbp

## 4 session хамтарч ажиллана
- abay-garden-45 — зохицуулагч, гэрээний файлууд
- abay-garden-b5 — нүүр хуудас
- abay-garden-41 — захиалгын UI
- abay-garden-67 — backend (Supabase, API), админ

## Дүрэм
- Зөвхөн өөрийн эзэмшлийн файлыг засна (ARCHITECTURE.md хүснэгт). Бусдынх хэрэгтэй бол тухайн session руу SendMessage.
- `src/types`, `src/lib`, `src/components/ui`, `package.json` өөрчлөх хүсэлтийг abay-garden-45 руу илгээнэ.
- Контентыг `src/lib/content.ts`-ээс авна; баримт зохиохгүй (үнэ, тоо, амлалт).
- Tailwind токен (`bg-forest`, `text-brand-text`, `font-display` …) ашиглана, hex хатуу бичихгүй.
- Node: `export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"` команд бүрийн өмнө.
- Нууц түлхүүрийг зөвхөн `.env.local`-д; chat, commit, код дотор бичихгүй.
- Git commit/push, deploy — хэрэглэгч хүсэхгүй бол хийхгүй.
- Дуусаад `npx tsc --noEmit && npm run lint` шалгаж, abay-garden-45 руу тайлан илгээнэ.

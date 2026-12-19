# Абая Гарден вебсайт — Архитектур

- **Дизайн:** https://claude.ai/artifact/8nA2xAzj49ZWeBTjHN1dbp (Нүүр хуудас, Захиалга — Play дарж туршина)
- **Компанийн мэдээлэл:** `research/company-info.md`
- **Стек:** Next.js 15 (App Router, TS, `src/`), Tailwind v4, Supabase (Postgres + Auth), zod

## Хуудас ба замууд
| Зам | Тайлбар | Эзэмшигч |
|---|---|---|
| `/` | Нүүр хуудас: зөвхөн Hero, Салбарууд, CTA, footer | abay-garden-b5 |
| `/uilchilgee` | Үйлчилгээ | abay-garden-b5 |
| `/une` | Үнэ: үнийн жагсаалт, бодисын мэдээлэл, цацах багаж, тооцоолуур, лабораторийн тайлан | abay-garden-b5 |
| `/turshlaga` | Туршлага: тоон үзүүлэлт, хийсэн ажлын постерууд (админаас), сэтгэгдэл | abay-garden-41 |
| `/zahialga` | Захиалга: үйлчилгээ → өдөр → цаг → мэдээлэл → илгээх | abay-garden-41 |
| `/admin`, `/admin/login` | Захиалгын жагсаалт, төлөв солих, өдөр хаах; нэвтрэлт | abay-garden-67 |
| `/admin/media` | Зураг/PDF оруулах; `/admin` дээр статистик | abay-garden-67 |
| `/api/*` | REST API | abay-garden-67 |

## Файл эзэмшил (БУСДЫН ФАЙЛЫГ ЗАСАХГҮЙ)
| Session | Эзэмших |
|---|---|
| **abay-garden-website-architecture** (зохицуулагч, хуучнаар abay-garden-45) | `src/types/*`, `src/lib/*`, `src/components/ui/*`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `next.config.ts`, `docs/*`, `CLAUDE.md`, `package.json` |
| **abay-garden-b5** (нүүр + мэдээллийн хуудсууд) | `src/app/page.tsx`, `src/app/{uilchilgee,une}/*`, `src/components/site/*` (Header, Footer), `src/components/landing/*` |
| **abay-garden-41** (захиалгын UI, туршлага) | `src/app/zahialga/*`, `src/components/booking/*`, `src/app/turshlaga/*`, `src/components/experience/*` |
| **abay-garden-67** (backend, админ) | `src/app/api/*`, `src/server/*`, `src/app/admin/*`, `src/components/admin/*`, `src/middleware.ts`, `supabase/*` |

- Гэрээний файл (`src/types`, `src/lib`, `components/ui`) өөрчлөх, эсвэл **npm пакет нэмэх** хэрэгтэй бол abay-garden-website-architecture руу мессеж илгээнэ.
- Header/Footer-ийг b5 хийнэ; `/zahialga` ба бусад хуудас `@/components/site/Header`, `Footer`-ийг import хийж ашиглана.

## Гэрээ
### Төрлүүд — `src/types/index.ts`
`Service`, `TimeSlot`, `Booking`, `BookingStatus`, `DayStatus`, `DayAvailability`, `AvailabilityResponse`, `CreateBookingResponse`.

### Validation — `src/lib/validation.ts`
`bookingInputSchema` (zod) — маягт (client) ба `POST /api/bookings` (server) хоёулаа ашиглана.

### Контент (CMS) — `src/lib/cms/*` — админаас засагдана
- `schema.ts` — `contentSchema` (zod), `contentDefaults`, `SiteContent`, `ContentKey`, `fillTemplate()`, `parseSection()`. Хэсгүүд: `seo`, `company`, `header`, `hero`, `stats`, `services`, `pricing`, `branches`, `cta`, `footer`, `booking`, `about` (+ доорх шинэ хэсгүүд).
- `get-content.ts` — `await getSiteContent()` → `SiteContent` (**server-only**, кэш tag `cms`). DB-д мөр байхгүй/буруу бол анхдагч утга.
- `save.ts` — `saveContentSection(key, data, userId)`, `resetContentSection(key)` (**дуудагч `requireAdmin()` хийнэ**), хадгалахад `revalidateTag("cms")`.
- `fields.ts` — `sectionDefs`: админы маягтын тодорхойлолт (монгол шошго, төрөл, жагсаалтын талбар) — засварлагчийг үүнээс автоматаар үүсгэнэ.
- `booking-config.ts` — `await getBookingConfig()` → `{services, timeSlots, season}` DB-ээс (`services`, `time_slots`, `settings`), кэш tag `booking-config`. Админ эдгээрийг өөрчлөхөд `revalidateTag(BOOKING_CONFIG_TAG)`.
- DB: `cms_content(key, data jsonb, updated_at, updated_by)` — `0004_cms_content` (RLS: зөвхөн админ; сайт service role-оор уншина). ⚠️ `site_content` нэртэй хүснэгт өөр сайтынх.

**Дүрэм:** сайтад харагдах текстийг компонентод хатуу бичихгүй, `@/lib/content`-ийн `company`/`stats`/… -г шууд import хийхгүй — Server Component-д `getSiteContent()`, client component-д props-оор дамжуулна. Жижиг UI шошго (алдааны мессеж, aria, placeholder, "Сонгоогүй") кодонд үлдэж болно.
`src/lib/content.ts` — зөвхөн fallback (`bookingServices`, `timeSlots`, `season` — DB холбогдоогүй үед) болон хуучин экспорт; шинэ кодонд ашиглахгүй.

### Шинэ боломжууд (2026-12-06) — гэрээ
- **CMS хэсэг нэмэгдсэн:** `calculator`, `testimonials` (анхдагч хоосон → нуух), `gallery`, `documents`; `company.messengerUrl/messengerLabel/mapQuery`; `booking.secondSpray*`; `seo.googleVerification`.
- `src/lib/calculator.ts` — `estimateCost(params, {areaM2, sprays, mode:'crew'|'self', includeTool})`, `addDaysIso(iso, n)`. 700 м², 2 цацалт, crew = 220,000₮.
- `src/lib/media.ts` (**server-only**) — `getMedia('photo'|'document')` → `MediaItem[]` (кэш tag `media`), `MEDIA_BUCKET='abay-media'`, `MEDIA_MIME`, `MEDIA_MAX_BYTES` (10MB), `mediaPublicUrl(path)`.
- `src/lib/notify.ts` (**server-only**) — `notifyNewBooking(BookingNotice)`; Telegram (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) ба/эсвэл Resend имэйл (`RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, `NOTIFY_EMAIL_FROM`). Env байхгүй бол юу ч хийхгүй, throw хийхгүй. API-д `after(() => notify...)` (next/server).
- Төрөл: `MediaItem`, `MediaKind`.
- DB `0005_media_rentals`: `cms_media(id, kind photo|document, title, caption, path, sort)` нийтэд уншина; storage bucket `abay-media` (public, зөвхөн админ бичнэ); `rental_requests` (түрээс хасагдсан — кодоос ашиглахгүй, хүснэгт үлдсэн).
- 2-р цацалт: `/zahialga?service=spray&date=YYYY-MM-DD` — урьдчилан бөглөнө.

### Хуудас салгалт (2026-12-08)
- Нүүрэнд зөвхөн Hero, Branches, CtaBanner. Бусад нь тусдаа хуудас (дээрх хүснэгт). Header nav анхдагч: /uilchilgee, /turshlaga, /une, /#branches, #contact.
- "Үр дүн" → **Туршлага**. Хийсэн ажлыг **постер** (босоо 3:4 зураг) хэлбэрээр: `getMedia("photo")` = постерууд (тусдаа kind нэмээгүй), гарчиг нь CMS `gallery`. Админы таб «Постер, файл».
- CMS шинэ: `pages` (4 хуудасны meta), `chemical` (бодисын дэлгэрэнгүй картууд), `sprayer` (өөрөө цацах багаж: үнэ, онцлог, зураг URL, `/zahialga?service=self` товч). Кэш `cms-content-v3`.

- 2026-12-08: Түгээмэл асуулт (`/asuult`, CMS `faq`) ба Google Maps (`company.mapQuery`) хэрэглэгчийн хүсэлтээр бүрмөсөн хасагдсан.

- 2026-12-08: Цагийн хуваарь = 1 цагийн ажил + 30 мин завсар: s0911 (09:00–10:00, түүхэн ID), s1030, s1200, s1330, s1500, s1630 (DB-д шинэчилсэн). Захиалгын `district` талбар = **дэлгэрэнгүй хаяг** (5–300 тэмдэгт), `note` = нэмэлт тайлбар. Захиалгын хуудсанд тооцоолуур хажууд.

### Үйлчилгээ бүрийн захиалгын хугацаа (2026-12-09)
- DB `0006_service_seasons`: `services.season_start_md/season_end_md` (сар*100+өдөр, NULL = settings.season). Шинэ үйлчилгээ **`lawn` "Зүлэг тарих"**; `mow` = "Хадах".
- Хугацаа: spray 5/25–9/10 · self 5/1–9/30 · mow 5/1–9/30 · lawn 5/15–7/20 · tree 5/1–9/30 · pest 5/1–9/30.
- `get_availability(p_from, p_to, p_service_id default null)` — үйлчилгээ өгвөл түүний хугацаагаар `day_closed`. `create_booking` нь тухайн үйлчилгээний хугацаа + `active`-ийг шалгана (`day_closed`).
- Төрөл: `Service.season?: SeasonRange | null`, `SeasonRange`, `MonthDay`; `ServiceId` + `lawn`. Туслах: `src/lib/season.ts` (`effectiveSeason`, `isInSeason`, `seasonLabel`, `seasonBounds`, `mdNumber`, `mdFromNumber`). `mockAvailability(from, to, range?)`.
- API: `GET /api/availability?from&to&service=<id>` — service өгвөл тухайн үйлчилгээний хугацаагаар.

### Шарилж устгалын салбарууд (2026-12-09)
- CMS `branches` + `outletsTitle` (текст), `outlets: {name}[]` (≤40, **утасгүй** — хэрэглэгчийн шийдвэр). Анхдагч: 14 салбар (постероос). Кэш `cms-content-v7`.
- `Branches.tsx` (b5): `outlets` хоосон биш бол `outletsTitle` дэд гарчигтай нэрсийн жагсаалт харуулна.

### Байгууллагын танилцуулга 2026-аас нэмсэн (2026-12-09)
- `company.phone2` (`""` эсвэл 6–8 цифр), `company.phone2Display` — хоосон бол харуулахгүй. Header/Footer (b5).
- 2026-12-16 (CTO): `company.phone2`/`phone2Display`-ийн анхдагч утга хоосон — хоёр дахь утас сайтад харагдахгүй. Кэш `cms-content-v19`.
- `stats.reportTitle`, `stats.reportItems: {value, text}[]` — «2025 оны ажлын тайлан» тусдаа блок, хуучин тоотой зэрэгцэнэ. `ExperienceStats` (41). Хоосон бол нуух.
- `pricing.orgTitle`, `orgSubtitle`, `orgItems: {label, unit, priceMnt, totalMnt}[]` (НӨАТ-гүй / НӨАТ-тай), `orgNotesTitle`, `orgNotes: {text}[]` — /une дээр иргэдийн үнээс тусдаа хүснэгт (b5). Тооцоолуур, захиалгын үнэ өөрчлөгдөөгүй.
- Шинэ CMS хэсэг **`about`**: `eyebrow`, `title`, `intro`, `timeline: {year, text}[]`, `projectTitle`, `projectText` — /turshlaga (41).
- `layout.tsx` JSON-LD `foundingDate: "2018-05-15"`. Кэш `cms-content-v8`.

### Түрээс хасагдсан, захиалгад үнэ (2026-12-09)
- Тоног төхөөрөмж түрээсийг хэрэглэгчийн хүсэлтээр **бүрмөсөн хассан**: `/turees`, `/api/rentals`, `/admin/rentals`, `RentalForm`, CMS `rental` ба `pricing.rentals*`, `sprayer.rentLabel`, `rentalInputSchema`, `Rental*` төрөл, `notifyRentalRequest`. Дээрх «Шинэ боломжууд (2026-12-06)»-ийн түрээсийн хэсэг хүчингүй.
- DB `rental_requests` хүснэгтийг **үлдээсэн** (1 мөр байгаа, кодоос ашиглахгүй).
- CMS `booking.servicePrices: {service, text}[]` — үйлчилгээ бүрийн үнийн мөр (mow, lawn, tree — байгууллагын үнийн саналаас, НӨАТ-тай), `booking.orgLinkLabel` → `/une#org-prices`. Захиалгын хураангуйд `pricing.orgNotes` харагдана. Кэш `cms-content-v9`.

### Газрын зураг, үйлчилгээ сонгох, хямдрал, дүүрэг/аймаг (2026-12-12)
- `src/lib/mongolia-map.ts` — `MONGOLIA_VIEWBOX`, `AIMAGS {id,name,d,cx,cy}[]` (21 аймаг + УБ; geoBoundaries gbOpen MNG ADM1, **CC BY 4.0** — footer/зураг дээр эх сурвалжийг дурдах), `AIMAG_NAMES`, `parseRegions(text)`. CMS `branches.items[].regions` ("Орхон, Булган, Хөвсгөл"), `branches.mapHint`.
- 2026-12-16 (CTO): `branches.items[].phone` заавал биш — утасгүй салбар (Ховд, Өвөрхангай) `tel:`-гүй, `branches.noPhoneLabel` («Байршилтай») харуулна; JSON-LD `contactPoint`-д орохгүй. Кэш `cms-content-v22`.
- CMS `services.items[].bookingService` (`""` | ServiceId), `selectHint`, `bookLabel`, `selectedLabel`. /uilchilgee: нэг карт сонгоод → `/zahialga?service=<id>`. Анхдагч 5 карт (spray, self, mow, lawn, tree).
- **НӨАТ сайтаас хасагдсан:** `pricing.orgItems {label, unit, priceMnt}` — `priceMnt` = эцсийн (НӨАТ-тай) үнэ; `totalMnt` хасагдсан.
- Хямдрал: CMS `calculator.discountMinAreaM2` (5000), `discountPercent` (10), `discountLabel`. `estimateCost` → `subtotalMnt`, `discountPercent`, `discountMnt`, `totalMnt`; хямдрал зөвхөн бодис + ажлын хөлсөнд (багаж биш).
- Захиалга: `bookingInputSchema.region` (заавал), `Booking.region: string | null`, CMS `booking.regionLabel/regionPlaceholder/regions {group,name}[]` (УБ 9 дүүрэг + 9 аймаг). DB `bookings.region`, RPC `p_region` (67).
- Сайтын бүх текст кирилл (Facebook → Фэйсбүүк, Messenger → Мессенжер, «Татах (PDF)» → «Татах»). Кэш `cms-content-v10`.

### Бүх харагдах текст админаас (2026-12-12)
- CMS шинэ хэсэг **`bookingForm`** — захиалгын маягтын шошго/placeholder, хураангуй, хуанлийн тайлбар, илгээх алдаа (`{phone}`). `calculator`-д шошгууд (`areaLabel` … `totalLabel`, `bookingTitle`, `noEstimateText`, `estimateLabel`). `pricing.orgCol*`, `gallery.emptyText`. Кэш `cms-content-v11`.
- Кодонд үлдэх: талбар тус бүрийн validation мессеж, aria-label, гараг/сарын нэр, lightbox товч, honeypot.
- `admins`-д `admin@demo.mn` нэмэгдсэн (2026-12-12). `0007_booking_region` Supabase-д хэрэгжсэн.

### Онлайн төлбөр (Moni, PocketZero) + хорооны бүсчлэл (2026-12-13)
- **Урсгал:** маягт (үйлчилгээ, м²/модны тоо, цацалт, дүүрэг → хороо, нийлүүлэгч) → `POST /api/bookings` → сервер `quoteBooking()`-оор дүн бодож, захиалгыг `payment_status='pending'` + `hold_until = now + PAYMENT_HOLD_MINUTES` болгон үүсгэж, адаптерээр нэхэмжлэх үүсгэнэ → хариу `{id, amountMnt, payment: PaymentSession}` → client QR/deeplink харуулж `POST /api/payments/{id}` (body `{phone}`, утсыг URL-д бүү тавь — логт үлдэнэ) 4 сек тутам асууна → сервер `checkInvoice()` → paid бол `paid_at`, `payment_status='paid'`.
- **Callback:** `POST /api/payments/{provider}/callback` — биед итгэхгүй, зөвхөн `checkInvoice()`-оор дахин шалгах дохио. Төлөгдсөн гэж тэмдэглэх нь idempotent, дүн таарах ёстой.
- **Сул цаг:** `pending` ба `hold_until > now`, эсвэл `paid`, эсвэл `payment_status='none'` (хуучин/төлбөргүй) захиалга л цаг эзэлнэ. Хугацаа дууссан pending → `expired`.
- **Төлбөр унтраалттай** (env-д нийлүүлэгчийн түлхүүр байхгүй): `GET /api/payments/providers` → `[]`, захиалга хуучин урсгалаар (`payment_status='none'`) үүснэ.
- **Нийлүүлэгчийн адаптер** `src/server/payments/{moni,pocketzero}.ts` нь `PaymentGateway`-ийг (`src/lib/payments.ts`) хэрэгжүүлнэ. API хаяг, талбар, гарын үсгийг ЗӨВХӨН албан ёсны баримт бичгээс авна. Баримт ирэх хүртэл `mock` адаптер зөвхөн `NODE_ENV !== "production"` ба `PAYMENT_MOCK=1` үед.
- **Гэрээ:** `src/lib/pricing.ts` (`quoteBooking`, `SERVICE_UNIT`), `src/lib/zones.ts` (`khorooOptions`, `zoneFor`, `parseKhoroos`), `src/lib/payments.ts`, `src/types` (`PaymentStatus`, `PaymentSession`, `PaymentStatusResponse`, `PaymentProvidersResponse`, `Booking`-ийн шинэ талбарууд), `bookingInputSchema` (`khoroo`, `quantity`, `sprays`, `includeTool`, `paymentProvider`).
- **CMS:** `booking.priceRules` (mow 700 м² = 253,000₮, ≥10,000 м² бол 316₮/м²; lawn 27,830₮/м²; tree 11,638₮/ш), `zones` (13 бүс, 7 дүүргийн хорооны тоо = Excel-ийн хамгийн их дугаар, хороо → бүс), `payment` (бичвэр), `bookingForm.khoroo*`, `treeCountLabel`, `quantityRequired`, `errorPaymentUnavailable`. Кэш `cms-content-v13`.
- Хямдрал (5,000 м²-ээс 10%) м²-аар бодогдох бүх үйлчилгээнд (багаж оруулахгүй). Багануур, Багахангай захиалгын жагсаалтаас хасагдсан (2026-12-13, хэрэглэгч).
- Аймгийн бүс (2026-12-13, хэрэглэгч): 14 «Эрдэнэт, Булган» (Орхон + Булган аймаг), 15 «Хөвсгөл» — `map.khoroos` хоосон = аймаг бүхэлдээ. Хэнтийн салбар → «Сүхбаатар, Баруун-Урт» (утас хэвээр), Хэнтий аймаг захиалгын жагсаалтаас хасагдсан. 10,000 м²-ээс дээш хадалтад бөөний үнэ + 10% хамт хэвээр (хэрэглэгч баталсан). Кэш v15.
- Бүсгүй хороо → `zone = null`, админд «Бүсгүй» шүүлтүүр. Excel-ийн зөрүү: БЗД-14 хоёр бүсэд → 5-р бүс (хэрэглэгч сонгосон).

### Модны шавжны бодис цацалт — `pest` (2026-12-13)
- Шинэ ServiceId `pest` («Модны шавжны бодис цацалт»), `SERVICE_UNIT.pest = "piece"` — tree шиг модны тоо асууна. Захиалгын хугацаа 5/1–9/30, sort 6 (migration 0009, seed).
- Үнэ хэрэглэгчээс ирээгүй: CMS `booking.priceRules` pest `blockPriceMnt = 0` → `quoteBooking` = `no_price`. Онлайн төлбөр асаалттай үед API 422 `no_price`; унтраалттай үед захиалга төлбөргүй орно. Хураангуйд `bookingForm.noPriceText`, алдаанд `bookingForm.errorNoPrice` (`{phone}`). Үнэ ирэхэд админ «Онлайн үнийн дүрэм»-д pest-ийн нэгжийн үнийг оруулна — код өөрчлөхгүй.
- Нүүр хуудасны «Бидний хийдэг ажил»-д 6 дахь карт (bookingService `pest`), icon `PestIcon`. Кэш `cms-content-v16`.

### Улаанбаатарын газрын зураг — шарилж устгалын салбарууд (2026-12-12)
- `src/lib/ub-map.ts` — `UB_VIEWBOX`, `UB_DISTRICTS` (7 төв дүүрэг, geoBoundaries ADM2, CC BY 4.0), `UB_DISTRICT_NAMES`, `parseDistrict()`. Багануур, Багахангай ороогүй.
- CMS `branches.outlets[].district`, `branches.outletsMapHint`. Outlet → дүүргийн хуваарилалтыг хэрэглэгч баталгаажуулсан (2026-12-12). Кэш `cms-content-v12`.
- Газрын зургийн эх сурвалжийн мөр: «Хилийн мэдээлэл: ГеоБаундариз (CC BY 4.0)» (кирилл, лицензийн нэр л латин).

### Туслах — `src/lib/format.ts`
`formatMnt(132000) → "132,000₮"`, `formatDate`, `formatPhone`.

### API
| Method | Зам | Хүсэлт | Хариу |
|---|---|---|---|
| GET | `/api/availability?from=YYYY-MM-DD&to=YYYY-MM-DD` | — | `200 AvailabilityResponse` · `400` (≤120 хоног) · `429` · `500` |
| POST | `/api/bookings` | `BookingInput` JSON (+ honeypot `website`) | `201 {id}` · `400 {error:'validation',issues}` · `409 {error:'slot_full'\|'day_closed'}` · `429 {error:'rate_limited'}` · `500 {error:'server'}` |
| GET | `/api/services` | — | `200 Service[]` |

- Honeypot: body-ийн `website` хоосон биш бол хуурамч `201` буцааж, хадгалахгүй.
- Rate limit (IP-ээр, санах ойд): availability 120/мин, bookings 5/10 мин.
- Өнгөрсөн өдөр (УБ цагаар) → `409 day_closed`.

`SUPABASE_SERVICE_ROLE_KEY` тохируулаагүй үед route-ууд **mock** (`src/lib/availability-mock.ts`) руу шилжиж `X-Data-Source: mock` толгой буцаана. Mock дүрэм: улирлын гадна (5/25-аас өмнө, 9/10-аас хойш) = `closed`; 2027-05-26 = `full`; 2027-05-25 = `few` (зөвхөн 16:00–18:00 үлдсэн).

## Өгөгдлийн сан — `supabase/migrations/`
Төсөл: хэрэглэгчийн одоо байгаа Supabase төсөл (Free, ap-northeast-1) — өөр сайтын хүснэгтүүдтэй хамт; манай хүснэгтүүдийн нэр давхцахгүй. Дэлгэрэнгүй: `supabase/README.md`.
- `0001_init` — `services`, `time_slots`, `settings` (`season` = `{start_md:525,end_md:910}`), `blocked_dates`, `bookings`, `admins`; `get_availability(from,to)`; `create_booking(...)` (advisory lock + capacity; `day_closed` / `slot_full` / `slot_not_found` exception, зөвхөн service role)
- `0002_hardening` — `is_admin()` → `private.is_admin()`; `get_availability` зөвхөн service role, хугацаа ≤366 хоног
- `0003_past_days_closed` — өнгөрсөн өдөр (УБ цаг) `day_closed`
- RLS: services/time_slots/settings/blocked_dates нийтэд уншигдана; бичих ба `bookings` бүхэлдээ зөвхөн админ (эсвэл service role).
- Seed: `supabase/seed.sql` (`content.ts`-тэй ижил байх).

## Админ
- `/admin/login` — Supabase Auth email + нууц үг; `src/middleware.ts` session шинэчилж `/admin`-ийг хамгаална; `admins` хүснэгтэд байхгүй бол "эрхгүй".
- `/admin` — захиалгын жагсаалт (шүүлт, төлөв new→confirmed→done / cancelled, сэргээх), хаасан өдөр нэмэх/нээх.
- **Админ үүсгэх:** Supabase Dashboard → Authentication → Users → Add user (Auto Confirm) → SQL Editor:
  `insert into public.admins (user_id) select id from auth.users where email = '<имэйл>';`
- Зөвлөмж: Authentication → "Allow new users to sign up"-ийг унтраах.

## Дизайн систем
Tailwind өнгө (`globals.css @theme`): `forest`, `forest-2`, `brand`, `brand-text`, `brand-light`, `sun`, `sun-soft`, `cream`, `deep`, `mint`, `mint-2`, `line`, `ink`, `muted`, `disabled`, `danger`, `field`, `on-forest`, `on-forest-muted`.
Фонт: `font-display` (гарчиг), `font-sans` (текст) — хоёулаа Arial (2026-12-17; Montserrat, next/font хасагдсан; Arial-д 400/700 л тул `font-extrabold`/`font-black` ашиглахгүй). Радиус: `rounded-card` 24, `rounded-tile` 16, `rounded-field` 12.
Компонент: `Container`, `Button` / `LinkButton` / `buttonClass(variant,size)` (`primary|sun|outline-light|light`, `md|lg`), `SectionHeading`.
Дүрэм: **`bg-brand` дээр цагаан текст тавихгүй** (3.7:1) — цагаан текстэй ногоон дэвсгэр нь `bg-brand-text`; товч/холбоос ≥ 44px, текстийн контраст ≥ 4.5:1, утасны өргөнд (≤ 640px) бүх хэсэг нэг багана болно, emoji биш stroke SVG icon.

## Ажиллуулах
```bash
export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"   # Node 22 (nvm), shell бүрт
npm run dev -- -p 3001   # b5=3001, 41=3002, 67=3003, 45=3000
npm run lint && npm run build   # ажил дуусгахын өмнө заавал
```
Олон session нэг фолдерт ажилладаг тул `npm run build`-ийг зэрэг ажиллуулбал `.next` мөргөлдөнө — build-ийг `NEXT_DIST_DIR`-гүйгээр хийх бол бусадтай давхцахгүй байх, эсвэл `npx tsc --noEmit && npm run lint`-ээр шалгаад эцсийн build-ийг abay-garden-45 хийнэ.

### Фэйсбүүкийн постер (2026-12-15)
- Фэйсбүүк хуудасны зурагтай постуудыг сайтад харуулах. `/turshlaga` #posters: админы постер + `getFacebookPosts(12)` нэг `PosterGallery`-д, «Фэйсбүүкт үзэх» холбоостой (CMS `gallery.facebookLinkLabel`, `facebookFallbackTitle`; кэш `cms-content-v18`). Нүүр хуудсанд харуулаагүй.
- DB `0010_fb_posts`: `fb_posts(id, fb_post_id unique, message ≤5000, permalink_url, image_path unique, created_time, hidden, synced_at)`. RLS: нийтэд `hidden = false` уншина, бичих нь админ / service role. (Supabase-д хэрэгжсэн 2026-12-15; эхний sync 8 пост.)
- Зураг bucket `abay-media`-ийн `fb/<id>.jpg|png|webp`-д **хуулагдана** — Фэйсбүүкийн fbcdn URL-ийн хугацаа дуусдаг тул шууд холбоос ашиглахгүй.
- Env (зөвхөн server): `META_PAGE_ACCESS_TOKEN` (заавал), `META_APP_SECRET` (appsecret_proof), `META_PAGE_ID` (хоосон = "me"), `META_GRAPH_VERSION` (хоосон = "v23.0"), `CRON_SECRET`.
- `src/lib/facebook-posts.ts` (server-only): `getFacebookPosts(limit=12)` (1–48, кэш tag `FB_POSTS_TAG = "fb-posts"`, 1 цаг), `getAllFacebookPosts()` (админ, кэшгүй, ≤100), `isFacebookConfigured()`, `FB_IMAGE_PREFIX`.
- Төрөл: `FacebookPost`, `FacebookSyncResult`.
- Sync: `src/server/facebook/*`; cron `/api/cron/facebook-sync` (`vercel.json`, өдөр бүр UTC 01:00 = УБ 09:00); админ `/admin/facebook`.

### Бүсчлэл шинэчилсэн (2026-12-16)
- Эх файл: `horoo_buseer_davhardalgui.xlsx` («Нэгдсэн жагсаалт», 150 мөр) → CMS `zones` анхдагч утга (бүсийн нэр, `map`). 14, 15-р бүс (аймаг) хэвээр. Кэш `cms-content-v20`.
- БГД 20, 29-р хороо 10-р бүсээс **9-р бүс** рүү.
- Хороо dropdown ба серверийн шалгалт (`khorooOptions`) зөвхөн `map`-д бүртгэлтэй хороог зөвшөөрнө; `districts[].khorooCount` үүнд ашиглагдахгүй болсон.
- 3, 10, 13-р бүс хороо хуваарилаагүй (`list`-д нэр нь л үлдсэн).
- Хорооны сонголт бүрд бүсийн нэр харагдана: CMS `booking.khorooOptionZone` («{n}-р хороо · {zone}»), `khorooOptionLabel()` (`lib/zones.ts`); бүс олдохгүй бол `khorooOption`. Кэш `cms-content-v21`.

### Хорооны газрын зураг (2026-12-16)
- Нүүрний салбарын зураг: `src/lib/ub-khoroo-map.ts` (`UB_KHOROO_VIEWBOX`, `UB_KHOROOS`, `UB_DISTRICT_OUTLINES`) — автоматаар үүсдэг, гараар засахгүй: `node scripts/build-ub-khoroo-map.mjs`.
- Эх: `data/geo/ub-khoroos.json` (github.com/Tuvshin-Level/khoroo-map, 0BSD, албан бус). 7 төв дүүрэг, 197 хороо.
- Бүсийн өнгө `--color-zone-1..15` (globals.css). 15-аас их дугаартай бүс нэмбэл өнгө + `OutletsMap`-ийн `ZONE_FILL`/`ZONE_BG`-д нэмнэ.
- `ub-map.ts`: зөвхөн `parseDistrict` ашиглагдана (дүрсүүд хуучирсан).
- Бүсийг нэг нэгээр сонгоно: хороо дарахад тэр хорооны бүс (`zone` state) тод болж, legend-тэй синк; ижил бүсийг дахин дарвал, эсвэл бүсгүй хороо дарвал цуцлагдана. CMS `branches.outlets[].khoroo` (заавал биш, 0 = мэдэхгүй) байвал салбар сонгоход тэр хорооны бүс, байхгүй бол дүүрэг онцлогдоно. Кэш v29.
- Zoom/pan (1×–8×, `viewBox`): `components/landing/map-view.ts`. «Хотын төв» = 12-р бүсийн bbox; товчны бичвэр CMS `branches.mapZoom*`, `mapPanHint`. Дугуйгаар zoom хийхгүй. Кэш `cms-content-v23`.

### 2-р цацалт 40 хоног, цаг агаарын анхааруулга (2026-12-17, CTO)
- `booking.secondSprayGapDays` анхдагч 40 (өмнө 42); «40–45 хоног» бичвэрүүд «40 хоног» болсон.
- CMS `booking.weatherNoticeTitle/weatherNoticeText` — бороо орвол ажлыг дараагийн бороогүй өдөр шилжүүлнэ (оператор мэдэгдэнэ). Зөвхөн бичвэр, автомат шилжүүлэлт/цаг агаарын API байхгүй. `WeatherNotice` — `spray`/`self` үед огноо сонгох алхамд ба амжилтын дэлгэцэнд; бичвэр хоосон бол харагдахгүй. Кэш `cms-content-v24`.

### Салбар, өгөгдөл устгах хуудас (2026-12-17, CTO)
- `/ugugdul-ustgah` сайтаас холбоосгүй (Footer, `/nuutslal`, sitemap-аас хасав), `robots: noindex`; URL ажиллана (Meta «Data deletion URL»). `LegalPage.other` заавал биш. Админы `dataDeletion` хэсэг хэвээр.
- `branches.items`: «Эрдэнэт, Булган, Хөвсгөл» → «Эрдэнэт, Булган» ба «Хөвсгөл» (ижил утас); «Ховд аймаг» → «Дорнод аймаг» (утасгүй). Кэш `cms-content-v25`.

### Цаг агаарын анхааруулга бүх үйлчилгээнд, шинэ үйлчилгээ `haul` (2026-12-17, CTO)
- `booking.weatherNoticeServices: {service}[]` (анхдагч: spray, self, mow, lawn, tree, pest, haul) — жагсаалтад байгаа үйлчилгээнд `WeatherNotice` (огноо сонгох алхам + амжилтын дэлгэц). Анхдагч бичвэр «Бороотой өдөр үйлчилгээ үзүүлэх боломжгүй…». Админаас үйлчилгээ бүрээр тохируулна.
- Шинэ ServiceId **`haul`** «Өвсний хаягдал зөөвөрлөх» (м²-ээр, sort 7, 5/1–9/30). `booking.priceRules`: blockSize 700, blockPriceMnt 120,000 → ачилт = ceil(м² / 700). `SERVICE_UNIT.haul = "m2"` тул `calculator.discountMinAreaM2/discountPercent` хямдрал **орно** (≥5,000 м²-д 10%).
- Хураангуйд «{n} ачилт» (`bookingForm.loadsText`). Үйлчилгээний карт (`services.items`, `TruckIcon`), `booking.servicePrices`.
- DB `0011_haul_service.sql` (services_id_check + мөр) — **Supabase-д хэрэгжүүлэх шаардлагатай**; хэрэгжтэл захиалгын жагсаалтад haul харагдахгүй. Кэш `cms-content-v26`.

### Орон нутгийн үнэ, header-ийн нэр (2026-12-19, CTO)
- CMS `pricing.regionalItems: {label, priceMnt}[]` (≤20, анхдагч `[]`; `priceMnt` 0 бол үнэ харагдахгүй) — /une-ийн «Орон нутагт» шар картад жагсаалт. `regionalNote` заавал биш болсон (хоосон бол нуух), `pricing.items` max 20. Header-д `company.name` («Абая Гарден ХХК»). Кэш `cms-content-v27`.

### Үнийн жагсаалт → /uilchilgee, цэс, картын үнэ (2026-12-19, CTO)
- `/uilchilgee`: PageHeader → `Services` (картууд) → **`Pricing`** (үнийн жагсаалт, «Орон нутагт», байгууллагын үнэ `#org-prices`, «Мэдвэл зохих») → CtaBanner. `/une` = «Бодисны тайлбар»: Chemical, Sprayer, Calculator, Documents, CtaBanner (Pricing байхгүй). `/une` PageHeader-ийн eyebrow `pages.pricingEyebrow` («Бодис»).
- Цэс анхдагч «Үнэ» → «Бодисны тайлбар» (`/une`); `pages.pricingTitle/pricingDescription` анхдагч шинэчлэгдсэн. DB-д `pages`, `header` мөр байвал админаас засна. Захиалгын «Байгууллага, том талбайн үнэ» холбоос → `/uilchilgee#org-prices`.
- Үйлчилгээний карт дээр үнэ: `services.items[].price` (хоосон бол `booking.servicePrices[service]`), `services.priceLabel`. `servicePrices` анхдагчид spray (220,000₮), self (132,000₮ + багаж 55,000₮) нэмэгдсэн. Хуучин DB мөрөнд `price` байхгүй бол заавал биш (optional). Кэш `cms-content-v28`.

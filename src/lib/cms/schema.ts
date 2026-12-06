/**
 * CMS контентын схем + анхдагч утга. Админаас засагдах сайтын бүх текст энд тодорхойлогдоно.
 * Эзэмшигч: abay-garden-website-architecture (зохицуулагч). Талбар нэмэх хүсэлтээ мессежээр илгээнэ үү.
 *
 * Дүрэм:
 * - Хэсэг (section) бүр `cms_content` хүснэгтийн нэг мөр (key = хэсгийн нэр, data = jsonb).
 * - DB-д байхгүй / буруу хэлбэртэй бол `contentDefaults` ашиглана (сайт хэзээ ч эвдрэхгүй).
 * - Текстэд `{name}` гэх мэт placeholder байж болно — компонент нь `fillTemplate()`-аар орлуулна.
 */
import { z } from "zod";

const text = (max = 300) => z.string().trim().min(1, "Хоосон байж болохгүй").max(max);
const optionalText = (max = 300) => z.string().trim().max(max);
const longText = (max = 2000) => text(max);
const priceMnt = z.coerce.number().int().min(0).max(1_000_000_000);
const phoneDigits = z.string().regex(/^\d{6,8}$/, "Зөвхөн цифр, 6–8 орон");
const intIn = (min: number, max: number) => z.coerce.number().int().min(min).max(max);

export const contentSchema = z.object({
  seo: z.object({
    title: text(120),
    description: longText(300),
    ogDescription: longText(300),
    /** Google Search Console-ийн баталгаажуулах код (content="..." доторх утга). Хоосон бол тавихгүй. */
    googleVerification: optionalText(100),
  }),
  company: z.object({
    name: text(),
    shortName: text(),
    tagline: text(),
    project: text(),
    phone: phoneDigits,
    phoneDisplay: text(30),
    email: z.string().trim().email("Имэйл буруу"),
    facebook: z.string().trim().url("Холбоос буруу"),
    facebookLabel: text(),
    address: longText(500),
    /** Хөвөгч "Messenger-ээр бичих" товчны холбоос. Хоосон бол товч нуугдана. */
    messengerUrl: z.union([z.literal(""), z.string().trim().url("Холбоос буруу")]),
    messengerLabel: text(40),
    /** Google Maps-д хайх хаяг/газрын нэр (оффисын газрын зураг). Хоосон бол газрын зураг нуугдана. */
    mapQuery: optionalText(200),
  }),
  header: z.object({
    ctaLabel: text(40),
    nav: z.array(z.object({ href: text(100), label: text(40) })).min(1).max(8),
  }),
  hero: z.object({
    badge: optionalText(120),
    headline: text(200),
    intro: longText(600),
    primaryCta: text(60),
    callPrefix: text(30),
    factsTitle: text(60),
    facts: z.array(z.object({ value: text(20), text: text(160) })).min(1).max(4),
    factsNote: longText(500),
  }),
  stats: z.object({
    eyebrow: text(80),
    title: text(160),
    totalLabel: text(80),
    totalValue: text(40),
    items: z.array(z.object({ label: text(80), value: text(40) })).max(8),
  }),
  services: z.object({
    eyebrow: text(80),
    title: text(160),
    items: z.array(z.object({ title: text(100), text: longText(500) })).min(1).max(8),
  }),
  pricing: z.object({
    eyebrow: text(80),
    title: text(160),
    subtitle: optionalText(200),
    items: z.array(z.object({ label: text(120), priceMnt })).max(12),
    rentalsTitle: text(100),
    rentalsNote: optionalText(160),
    rentals: z.array(z.object({ label: text(100), priceMnt })).max(12),
    regionalTitle: text(100),
    regionalNote: longText(400),
  }),
  branches: z.object({
    eyebrow: text(80),
    title: text(160),
    items: z.array(z.object({ name: text(100), phone: phoneDigits })).max(20),
  }),
  cta: z.object({
    title: text(160),
    text: longText(500),
    button: text(60),
  }),
  footer: z.object({
    officeTitle: text(60),
    contactTitle: text(60),
    copyright: text(120),
  }),
  booking: z.object({
    metaTitle: text(80),
    metaDescription: longText(300),
    backLink: text(60),
    title: text(120),
    intro: longText(500),
    stepService: text(60),
    stepDate: text(60),
    stepSlot: text(60),
    stepContact: text(60),
    summaryTitle: text(60),
    priceLabel: text(60),
    priceNote: longText(400),
    submitLabel: text(40),
    successTitle: text(120),
    /** `{name}` = захиалагчийн нэр */
    successText: longText(500),
    newBookingLabel: text(60),
    /** 2-р цацалтын санал (амжилтын дэлгэц). `{date}` = санал болгох огноо */
    secondSprayTitle: text(120),
    secondSprayText: longText(400),
    secondSprayCta: text(60),
    /** 1-р цацалтаас хойш хэдэн хоногийн дараа (40–45 гэж зөвлөдөг) */
    secondSprayGapDays: intIn(1, 120),
  }),
  /** Үнийн тооцоолуур. Тооцоо: lib/calculator.ts → estimateCost() */
  calculator: z.object({
    eyebrow: text(80),
    title: text(160),
    intro: longText(400),
    unitAreaM2: intIn(1, 1_000_000),
    chemicalPerUnitMnt: priceMnt,
    laborPerUnitMnt: priceMnt,
    toolPriceMnt: priceMnt,
    defaultAreaM2: intIn(1, 10_000_000),
    note: longText(400),
  }),
  faq: z.object({
    eyebrow: text(80),
    title: text(160),
    items: z.array(z.object({ q: text(200), a: longText(1500) })).max(20),
  }),
  testimonials: z.object({
    eyebrow: text(80),
    title: text(160),
    /** Зөвхөн жинхэнэ сэтгэгдэл. Хоосон бол хэсэг нуугдана. */
    items: z
      .array(z.object({ name: text(80), place: optionalText(80), text: longText(800), rating: intIn(1, 5) }))
      .max(12),
  }),
  /** Ажлын зургийн галерей — зургууд cms_media (kind=photo)-оос, энд зөвхөн гарчиг */
  gallery: z.object({
    eyebrow: text(80),
    title: text(160),
    subtitle: optionalText(300),
  }),
  /** Лабораторийн тайлан, гэрчилгээ — файлууд cms_media (kind=document)-оос */
  documents: z.object({
    eyebrow: text(80),
    title: text(160),
    subtitle: optionalText(300),
    downloadLabel: text(40),
  }),
  /** /turees — тоног төхөөрөмж түрээсийн хүсэлт (төхөөрөмж, үнэ нь pricing.rentals-аас) */
  rental: z.object({
    metaTitle: text(80),
    metaDescription: longText(300),
    title: text(120),
    intro: longText(500),
    submitLabel: text(40),
    successTitle: text(120),
    /** `{name}` = захиалагчийн нэр */
    successText: longText(500),
    linkLabel: text(60),
  }),
});

export type SiteContent = z.infer<typeof contentSchema>;
export type ContentKey = keyof SiteContent;
export const contentKeys = Object.keys(contentSchema.shape) as ContentKey[];

/** Анхдагч утга — одоогийн сайтын текст (research/company-info.md-д тулгуурласан). */
export const contentDefaults: SiteContent = {
  seo: {
    title: "Абая Гарден — Шарилж устгал",
    description:
      "Монголын анхны шарилж устгалын мэргэжлийн байгууллага. Шарилжны бодис цацах, хадах, зүлэг тарих, мод засах үйлчилгээ. Өдөр, цагаа сонгож онлайнаар захиалаарай.",
    ogDescription: "Шарилжгүй гудамж, ногоон зүлэгтэй хашаа. 2027 оны захиалга нээлттэй.",
    googleVerification: "",
  },
  company: {
    name: "Абая Гарден ХХК",
    shortName: "Абая Гарден",
    tagline: "Шарилжгүй орчны төлөө",
    project: "«Шарилжгүй гудамж» төсөл 2025 оноос",
    phone: "72024040",
    phoneDisplay: "7202-4040",
    email: "operator.shariljustgal@gmail.com",
    facebook: "https://www.facebook.com/sharilj.ustgal",
    facebookLabel: "Facebook: Шарилж устгал",
    address:
      "УБ хот, СБД 8-р хороо, Монголын залуучуудын холбоо, 314 тоот (Спортын төв ордны хажууд)",
    messengerUrl: "https://m.me/sharilj.ustgal",
    messengerLabel: "Messenger-ээр бичих",
    mapQuery: "Спортын төв ордон, Улаанбаатар",
  },
  header: {
    ctaLabel: "Захиалах",
    nav: [
      { href: "/#services", label: "Үйлчилгээ" },
      { href: "/#results", label: "Үр дүн" },
      { href: "/#pricing", label: "Үнэ" },
      { href: "/#calculator", label: "Тооцоолуур" },
      { href: "/#faq", label: "Асуулт" },
      { href: "/#branches", label: "Салбарууд" },
      { href: "/#contact", label: "Холбоо барих" },
    ],
  },
  hero: {
    badge: "2027 оны урьдчилсан захиалга нээлттэй",
    headline: "Шарилжгүй гудамж, ногоон зүлэгтэй хашаа",
    intro:
      "Монголын анхны шарилж устгалын мэргэжлийн байгууллага. 9 дүүрэг, 21 аймагт хог ургамал, шарилжийг багасгаж, ногоон зүлэгний хүртээмжийг нэмэгдүүлж байна.",
    primaryCta: "Өдөр, цагаа сонгож захиалах",
    callPrefix: "Залгах:",
    factsTitle: "Бодисын үр дүн",
    facts: [
      { value: "100%", text: "1-р цацалтаар тухайн жилийн шарилж үхнэ" },
      { value: "5%", text: "2-р цацалтын дараа л дахин ургана" },
    ],
    factsNote:
      "5/25 – 9/10 хооронд, 40–45 хоногийн зайтай 2 удаа цацна. Хүний эрүүл мэндэд сөрөг нөлөөгүй, олон улсын шаардлага хангасан.",
  },
  stats: {
    eyebrow: "2025–2026 оны ажлын тойм",
    title: "Хамтдаа цэвэрлэж, ногоон орчин бүрдүүллээ",
    totalLabel: "Нийт устгасан талбай",
    totalValue: "2,489,000 м²",
    items: [
      { label: "Эрдэнэт хот", value: "1,524,000 м²" },
      { label: "Бодис цацалт", value: "653,000 м²" },
      { label: "Өвс, шарилж хадалт", value: "172,000 м²" },
      { label: "Булган хот", value: "140,000 м²" },
    ],
  },
  services: {
    eyebrow: "Үйлчилгээ",
    title: "Бидний хийдэг ажил",
    items: [
      {
        title: "Шарилжны бодисны үйлчилгээ",
        text: "Улирлын 2 удаагийн цацалтаар шарилжийг үндсээр нь устгана. Өөрөө цацах эсвэл манай багаар цацуулах боломжтой.",
      },
      { title: "Хадах, зүлэг тарих", text: "Өвс, шарилж хадаж, хашаа, гудамжинд ногоон зүлэг тарьж, засаж арчилна." },
      { title: "Мод засах үйлчилгээ", text: "Модны мөчир тайрч, хэлбэржүүлж, цэвэрлэгээ хийнэ. Өвлийн улиралд ч ажиллана." },
      { title: "Тоног төхөөрөмж түрээс", text: "Хадуур, зүлэг тэгшлэгч, бодис цацагчийг өдрөөр түрээслүүлнэ." },
    ],
  },
  pricing: {
    eyebrow: "Үнэ",
    title: "Ил тод үнэ",
    subtitle: "0.07 га (700 м²) талбайн жишиг үнэ",
    items: [
      { label: "Жилийн 2 удаагийн цацалтын бодис", priceMnt: 132_000 },
      { label: "1 удаагийн бодис", priceMnt: 66_000 },
      { label: "Цацах багаж", priceMnt: 55_000 },
      { label: "Манай багаар цацуулах (1 цацалт)", priceMnt: 44_000 },
    ],
    rentalsTitle: "Тоног төхөөрөмж түрээс",
    rentalsNote: "1 өдрийн үнэ · урьдчилсан бүртгэлтэй",
    rentals: [
      { label: "Хадуур", priceMnt: 50_000 },
      { label: "Зүлэг тэгшлэгч", priceMnt: 100_000 },
      { label: "Бодис цацагч", priceMnt: 15_000 },
    ],
    regionalTitle: "Орон нутагт",
    regionalNote: "14 аймагт төлөөлөгчтэй. Бусад газарт бодисыг унаанд тавьж илгээнэ.",
  },
  branches: {
    eyebrow: "Салбарууд",
    title: "Танд ойр салбар",
    items: [
      { name: "Улаанбаатар (төв оффис)", phone: "72024040" },
      { name: "Дархан, Сэлэнгэ", phone: "80972244" },
      { name: "Эрдэнэт, Булган, Хөвсгөл", phone: "86146622" },
      { name: "Завхан, Улиастай", phone: "89566619" },
      { name: "Төв аймаг, Заамар сум", phone: "99898681" },
      { name: "Хэнтий, Чингис хот", phone: "99063883" },
    ],
  },
  cta: {
    title: "2027 оны захиалгаа одоо өгөөрэй",
    text: "Үнэ нэмэгдээгүй байгаа дээр өдөр, цагаа сонгоод урьдчилан захиалаарай. 5/26-ны захиалга дүүрсэн.",
    button: "Захиалга өгөх",
  },
  footer: {
    officeTitle: "Оффис",
    contactTitle: "Холбоо барих",
    copyright: "© 2026 Абая Гарден ХХК",
  },
  booking: {
    metaTitle: "Захиалга өгөх",
    metaDescription: "Шарилж устгал, хадалт, мод засах үйлчилгээгээ өдөр, цагаа сонгоод онлайнаар захиалаарай.",
    backLink: "← Нүүр хуудас руу буцах",
    title: "Захиалга өгөх",
    intro: "Үйлчилгээ, өдөр, цагаа сонгоод мэдээллээ үлдээгээрэй. Оператор утсаар холбогдож баталгаажуулна.",
    stepService: "1. Үйлчилгээ сонгох",
    stepDate: "2. Өдөр сонгох",
    stepSlot: "3. Цаг сонгох",
    stepContact: "4. Таны мэдээлэл",
    summaryTitle: "Захиалгын хураангуй",
    priceLabel: "Жишиг үнэ (700 м²)",
    priceNote: "Эцсийн үнийг талбайн хэмжээгээр оператор тооцоолно. 5/25 – 9/10 хооронд, 40–45 хоногийн зайтай 2 удаа цацна.",
    submitLabel: "Захиалга илгээх",
    successTitle: "Хүсэлт илгээгдлээ",
    successText: "Баярлалаа, {name}. Оператор тантай утсаар холбогдож захиалгыг баталгаажуулна.",
    newBookingLabel: "Шинэ захиалга өгөх",
    secondSprayTitle: "2-р цацалтаа одоо товлох уу?",
    secondSprayText:
      "Шарилжийг бүрэн устгахад 40–45 хоногийн зайтай 2 удаа цацна. Санал болгох огноо: {date}.",
    secondSprayCta: "2-р цацалт захиалах",
    secondSprayGapDays: 42,
  },
  calculator: {
    eyebrow: "Тооцоолуур",
    title: "Талбайнхаа үнийг тооцоол",
    intro: "Талбайн хэмжээ, цацалтын тоо, хэн цацахаа сонгоход урьдчилсан үнэ гарна.",
    unitAreaM2: 700,
    chemicalPerUnitMnt: 66_000,
    laborPerUnitMnt: 44_000,
    toolPriceMnt: 55_000,
    defaultAreaM2: 700,
    note: "Урьдчилсан тооцоо: 700 м² тутамд жишиг үнээр. Эцсийн үнийг оператор талбайг тодруулж баталгаажуулна.",
  },
  faq: {
    eyebrow: "Түгээмэл асуулт",
    title: "Асуулт, хариулт",
    items: [
      {
        q: "Бодис хүний эрүүл мэндэд хоргүй юу?",
        a: "Хүний эрүүл мэндэд сөрөг нөлөөгүй, олон улсын шаардлага хангасан бодис. Байгаль орчны төлөв байдлын үнэлгээний дүгнэлттэй, 2 итгэмжлэгдсэн улсын лабораторийн шинжилгээний тайлантай.",
      },
      {
        q: "Хэдэн удаа цацах шаардлагатай вэ?",
        a: "40–45 хоногийн зайтай 2 удаа. 1-р цацалтаар тухайн жилийн шарилж 100% үхэж, 90% нь дахин ургана. 2-р цацалтаар тэр ургалт бүрэн үхэж, ердөө 5% л дахин ургана.",
      },
      {
        q: "Хэзээ цацдаг вэ?",
        a: "5/25 – 9/10 хооронд. Өдөр, цагаа сайтаас сонгож урьдчилан захиалж болно.",
      },
      {
        q: "Өөрөө цацаж болох уу?",
        a: "Болно. 700 м²-д жилийн 2 удаагийн бодис 132,000₮, цацах багаж 55,000₮. Бодис цацагчийг өдөрт 15,000₮-өөр түрээслэх боломжтой.",
      },
      {
        q: "Орон нутагт үйлчилдэг үү?",
        a: "9 дүүрэг, 21 аймагт үйлчилдэг, 14 аймагт төлөөлөгчтэй. Бусад газарт бодисыг унаанд тавьж илгээнэ.",
      },
    ],
  },
  testimonials: {
    eyebrow: "Сэтгэгдэл",
    title: "Үйлчлүүлэгчид юу хэлэв",
    items: [],
  },
  gallery: {
    eyebrow: "Ажлын зураг",
    title: "Өмнө ба дараа",
    subtitle: "Бидний хийсэн ажлууд",
  },
  documents: {
    eyebrow: "Баталгаа",
    title: "Лабораторийн тайлан, дүгнэлт",
    subtitle: "2 итгэмжлэгдсэн улсын лабораторийн шинжилгээ, байгаль орчны төлөв байдлын үнэлгээний дүгнэлт.",
    downloadLabel: "Татах (PDF)",
  },
  rental: {
    metaTitle: "Тоног төхөөрөмж түрээс",
    metaDescription: "Хадуур, зүлэг тэгшлэгч, бодис цацагчийг өдрөөр түрээслэх хүсэлтээ онлайнаар үлдээгээрэй.",
    title: "Тоног төхөөрөмж түрээслэх",
    intro: "Төхөөрөмж, өдрөө сонгоод мэдээллээ үлдээгээрэй. Оператор утсаар холбогдож баталгаажуулна.",
    submitLabel: "Хүсэлт илгээх",
    successTitle: "Хүсэлт илгээгдлээ",
    successText: "Баярлалаа, {name}. Оператор тантай утсаар холбогдож түрээсийг баталгаажуулна.",
    linkLabel: "Онлайнаар түрээслэх →",
  },
};

/** "Баярлалаа, {name}." + {name: "Бат"} → "Баярлалаа, Бат." */
export function fillTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}

/** Нэг хэсгийг DB-ийн өгөгдлөөр шинэчилж шалгана. Буруу бол null. */
export function parseSection<K extends ContentKey>(key: K, data: unknown): SiteContent[K] | null {
  const merged = { ...contentDefaults[key], ...(data && typeof data === "object" ? data : {}) };
  const r = contentSchema.shape[key].safeParse(merged);
  return r.success ? (r.data as SiteContent[K]) : null;
}

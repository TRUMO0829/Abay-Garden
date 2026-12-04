/**
 * Компанийн статик контент. Эх сурвалж: research/company-info.md (Facebook, bio.site).
 * Эзэмшигч: abay-garden-45. Текст засах хүсэлтээ мессежээр илгээнэ үү.
 */
import type { Service, TimeSlot } from "@/types";

export const company = {
  name: "Абая Гарден ХХК",
  shortName: "Абая Гарден",
  tagline: "Шарилжгүй орчны төлөө",
  headline: "Шарилжгүй гудамж, ногоон зүлэгтэй хашаа",
  intro:
    "Монголын анхны шарилж устгалын мэргэжлийн байгууллага. 9 дүүрэг, 21 аймагт хог ургамал, шарилжийг багасгаж, ногоон зүлэгний хүртээмжийг нэмэгдүүлж байна.",
  project: "«Шарилжгүй гудамж» төсөл 2025 оноос",
  phone: "72024040",
  phoneDisplay: "7202-4040",
  email: "operator.shariljustgal@gmail.com",
  facebook: "https://www.facebook.com/sharilj.ustgal",
  address:
    "УБ хот, СБД 8-р хороо, Монголын залуучуудын холбоо, 314 тоот (Спортын төв ордны хажууд)",
} as const;

export const sprayFacts = {
  firstSpray: { value: "100%", text: "1-р цацалтаар тухайн жилийн шарилж үхнэ" },
  secondSpray: { value: "5%", text: "2-р цацалтын дараа л дахин ургана" },
  schedule: "5/25 – 9/10 хооронд, 40–45 хоногийн зайтай 2 удаа цацна.",
  safety: "Хүний эрүүл мэндэд сөрөг нөлөөгүй, олон улсын шаардлага хангасан.",
  lab: "Байгаль орчны төлөв байдлын үнэлгээний дүгнэлттэй, 2 итгэмжлэгдсэн улсын лабораторийн шинжилгээтэй.",
} as const;

/** 2025–2026 оны ажлын тойм */
export const stats = {
  total: { label: "Нийт устгасан талбай", value: "2,489,000 м²" },
  items: [
    { label: "Эрдэнэт хот", value: "1,524,000 м²" },
    { label: "Бодис цацалт", value: "653,000 м²" },
    { label: "Өвс, шарилж хадалт", value: "172,000 м²" },
    { label: "Булган хот", value: "140,000 м²" },
  ],
} as const;

export const serviceCards = [
  {
    title: "Шарилжны бодисны үйлчилгээ",
    text: "Улирлын 2 удаагийн цацалтаар шарилжийг үндсээр нь устгана. Өөрөө цацах эсвэл манай багаар цацуулах боломжтой.",
  },
  {
    title: "Хадах, зүлэг тарих",
    text: "Өвс, шарилж хадаж, хашаа, гудамжинд ногоон зүлэг тарьж, засаж арчилна.",
  },
  {
    title: "Мод засах үйлчилгээ",
    text: "Модны мөчир тайрч, хэлбэржүүлж, цэвэрлэгээ хийнэ. Өвлийн улиралд ч ажиллана.",
  },
  {
    title: "Тоног төхөөрөмж түрээс",
    text: "Хадуур, зүлэг тэгшлэгч, бодис цацагчийг өдрөөр түрээслүүлнэ.",
  },
] as const;

/** 0.07 га (700 м²) талбайн жишиг үнэ */
export const prices = [
  { label: "Жилийн 2 удаагийн цацалтын бодис", priceMnt: 132_000 },
  { label: "1 удаагийн бодис", priceMnt: 66_000 },
  { label: "Цацах багаж", priceMnt: 55_000 },
  { label: "Манай багаар цацуулах (1 цацалт)", priceMnt: 44_000 },
] as const;

/** 1 өдрийн түрээс, урьдчилсан бүртгэлтэй */
export const rentals = [
  { label: "Хадуур", priceMnt: 50_000 },
  { label: "Зүлэг тэгшлэгч", priceMnt: 100_000 },
  { label: "Бодис цацагч", priceMnt: 15_000 },
] as const;

export const branches = [
  { name: "Улаанбаатар (төв оффис)", phone: "72024040" },
  { name: "Дархан, Сэлэнгэ", phone: "80972244" },
  { name: "Эрдэнэт, Булган, Хөвсгөл", phone: "86146622" },
  { name: "Завхан, Улиастай", phone: "89566619" },
  { name: "Төв аймаг, Заамар сум", phone: "99898681" },
  { name: "Хэнтий, Чингис хот", phone: "99063883" },
] as const;

export const regionalNote = "14 аймагт төлөөлөгчтэй. Бусад газарт бодисыг унаанд тавьж илгээнэ.";

export const navLinks = [
  { href: "/#services", label: "Үйлчилгээ" },
  { href: "/#results", label: "Үр дүн" },
  { href: "/#pricing", label: "Үнэ" },
  { href: "/#branches", label: "Салбарууд" },
  { href: "/#contact", label: "Холбоо барих" },
] as const;

/**
 * Захиалгын үйлчилгээ — DB-ийн `services` seed-тэй ижил байх ёстой (supabase/seed.sql).
 * spray = бодис 132,000 + 2 × цацалт 44,000.
 */
export const bookingServices: Service[] = [
  { id: "spray", title: "Бодис цацуулах", note: "Манай баг цацна · 2 удаа", priceMnt: 220_000, sort: 1, active: true },
  { id: "self", title: "Бодис авах (өөрөө цацах)", note: "2 удаагийн бодис", priceMnt: 132_000, sort: 2, active: true },
  { id: "mow", title: "Хадах, зүлэг тарих", note: "Талбайгаар үнэлнэ", priceMnt: null, sort: 3, active: true },
  { id: "tree", title: "Мод засах", note: "Модны тоогоор үнэлнэ", priceMnt: null, sort: 4, active: true },
];

/** Цагийн хуваарь — DB-ийн `time_slots` seed-тэй ижил. */
export const timeSlots: TimeSlot[] = [
  { id: "s0911", label: "09:00 – 11:00", startTime: "09:00", endTime: "11:00", capacity: 3, sort: 1 },
  { id: "s1113", label: "11:00 – 13:00", startTime: "11:00", endTime: "13:00", capacity: 3, sort: 2 },
  { id: "s1416", label: "14:00 – 16:00", startTime: "14:00", endTime: "16:00", capacity: 3, sort: 3 },
  { id: "s1618", label: "16:00 – 18:00", startTime: "16:00", endTime: "18:00", capacity: 3, sort: 4 },
];

/** Цацалтын улирал (сар, өдөр) — DB-ийн `settings` хүснэгттэй ижил. */
export const season = { start: { month: 5, day: 25 }, end: { month: 9, day: 10 } } as const;

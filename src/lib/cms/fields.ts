/**
 * Админы контент засварлагчийн маягтын тодорхойлолт (client-д ч ашиглаж болно).
 * Хэсэг бүрийн талбар, шошго, төрөл. `schema.ts`-тэй таарч байх ёстой.
 * Эзэмшигч: abay-garden-website-architecture.
 */
import type { ContentKey } from "./schema";

export type FieldKind = "text" | "textarea" | "number" | "phone" | "url" | "email";

export interface ScalarField {
  name: string;
  label: string;
  kind: FieldKind;
  hint?: string;
}

export interface ListField {
  name: string;
  label: string;
  kind: "list";
  itemLabel: string;
  itemFields: ScalarField[];
  min?: number;
  max?: number;
}

export type Field = ScalarField | ListField;

export interface SectionDef {
  key: ContentKey;
  title: string;
  description: string;
  /** Сайтын аль хуудсанд харагдах (урьдчилан харах холбоос) */
  previewHref: string;
  fields: Field[];
}

const t = (name: string, label: string, hint?: string): ScalarField => ({ name, label, kind: "text", hint });
const ta = (name: string, label: string, hint?: string): ScalarField => ({ name, label, kind: "textarea", hint });

export const sectionDefs: SectionDef[] = [
  {
    key: "company",
    title: "Компанийн мэдээлэл",
    description: "Нэр, утас, имэйл, хаяг — header, footer, захиалгын хуудсанд харагдана.",
    previewHref: "/#contact",
    fields: [
      t("name", "Албан ёсны нэр"),
      t("shortName", "Богино нэр (лого хажууд)"),
      t("tagline", "Уриа"),
      t("project", "Төслийн тэмдэглэл (footer)"),
      { name: "phone", label: "Утас (зөвхөн цифр)", kind: "phone", hint: "жишээ: 72024040 — залгах холбоосонд" },
      t("phoneDisplay", "Утас (харагдах хэлбэр)", "жишээ: 7202-4040"),
      { name: "email", label: "Имэйл", kind: "email" },
      { name: "facebook", label: "Facebook холбоос", kind: "url" },
      t("facebookLabel", "Facebook холбоосын бичвэр"),
      ta("address", "Оффисын хаяг"),
    ],
  },
  {
    key: "header",
    title: "Толгой хэсэг (цэс)",
    description: "Дээд цэсний холбоосууд ба захиалах товч.",
    previewHref: "/",
    fields: [
      t("ctaLabel", "Захиалах товчны бичвэр"),
      {
        name: "nav",
        label: "Цэсний холбоосууд",
        kind: "list",
        itemLabel: "Холбоос",
        min: 1,
        max: 8,
        itemFields: [t("label", "Бичвэр"), t("href", "Хаяг", "жишээ: /#services")],
      },
    ],
  },
  {
    key: "hero",
    title: "Нүүр — эхний хэсэг",
    description: "Хуудасны хамгийн дээд гарчиг, тайлбар, бодисын үр дүн.",
    previewHref: "/#top",
    fields: [
      t("badge", "Шар тэмдэг", "хоосон бол харагдахгүй"),
      t("headline", "Гол гарчиг"),
      ta("intro", "Тайлбар"),
      t("primaryCta", "Захиалах товч"),
      t("callPrefix", "Залгах товчны угтвар", "жишээ: Залгах:"),
      t("factsTitle", "Үр дүнгийн картын гарчиг"),
      {
        name: "facts",
        label: "Үр дүнгийн тоонууд",
        kind: "list",
        itemLabel: "Тоо",
        min: 1,
        max: 4,
        itemFields: [t("value", "Тоо", "жишээ: 100%"), t("text", "Тайлбар")],
      },
      ta("factsNote", "Картын доорх тэмдэглэл"),
    ],
  },
  {
    key: "stats",
    title: "Нүүр — ажлын тойм",
    description: "Устгасан талбайн статистик.",
    previewHref: "/#results",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      t("totalLabel", "Нийт дүнгийн шошго"),
      t("totalValue", "Нийт дүн", "жишээ: 2,489,000 м²"),
      {
        name: "items",
        label: "Бусад үзүүлэлт",
        kind: "list",
        itemLabel: "Үзүүлэлт",
        max: 8,
        itemFields: [t("label", "Шошго"), t("value", "Утга")],
      },
    ],
  },
  {
    key: "services",
    title: "Нүүр — үйлчилгээ",
    description: "Үйлчилгээний картууд.",
    previewHref: "/#services",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      {
        name: "items",
        label: "Үйлчилгээнүүд",
        kind: "list",
        itemLabel: "Үйлчилгээ",
        min: 1,
        max: 8,
        itemFields: [t("title", "Нэр"), ta("text", "Тайлбар")],
      },
    ],
  },
  {
    key: "pricing",
    title: "Нүүр — үнэ",
    description: "Үнийн жагсаалт, түрээс, орон нутгийн мэдээлэл.",
    previewHref: "/#pricing",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      t("subtitle", "Дэд гарчиг"),
      {
        name: "items",
        label: "Үнүүд",
        kind: "list",
        itemLabel: "Үнэ",
        max: 12,
        itemFields: [t("label", "Нэр"), { name: "priceMnt", label: "Үнэ (₮)", kind: "number" }],
      },
      t("rentalsTitle", "Түрээсийн гарчиг"),
      t("rentalsNote", "Түрээсийн тэмдэглэл"),
      {
        name: "rentals",
        label: "Түрээсийн үнэ",
        kind: "list",
        itemLabel: "Төхөөрөмж",
        max: 12,
        itemFields: [t("label", "Нэр"), { name: "priceMnt", label: "1 өдрийн үнэ (₮)", kind: "number" }],
      },
      t("regionalTitle", "Орон нутгийн картын гарчиг"),
      ta("regionalNote", "Орон нутгийн тайлбар"),
    ],
  },
  {
    key: "branches",
    title: "Нүүр — салбарууд",
    description: "Салбар, бүс бүрийн утас.",
    previewHref: "/#branches",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      {
        name: "items",
        label: "Салбарууд",
        kind: "list",
        itemLabel: "Салбар",
        max: 20,
        itemFields: [t("name", "Нэр / бүс"), { name: "phone", label: "Утас (цифр)", kind: "phone" }],
      },
    ],
  },
  {
    key: "cta",
    title: "Нүүр — захиалгын уриалга",
    description: "Хуудасны доод талын ногоон самбар.",
    previewHref: "/",
    fields: [t("title", "Гарчиг"), ta("text", "Тайлбар"), t("button", "Товч")],
  },
  {
    key: "footer",
    title: "Хөл хэсэг",
    description: "Footer-ийн гарчгууд.",
    previewHref: "/#contact",
    fields: [t("officeTitle", "Оффисын гарчиг"), t("contactTitle", "Холбоо барих гарчиг"), t("copyright", "Зохиогчийн эрх")],
  },
  {
    key: "booking",
    title: "Захиалгын хуудас",
    description: "Захиалгын хуудасны гарчиг, алхмууд, амжилтын мессеж.",
    previewHref: "/zahialga",
    fields: [
      t("title", "Гарчиг"),
      ta("intro", "Тайлбар"),
      t("backLink", "Буцах холбоос"),
      t("stepService", "1-р алхам"),
      t("stepDate", "2-р алхам"),
      t("stepSlot", "3-р алхам"),
      t("stepContact", "4-р алхам"),
      t("summaryTitle", "Хураангуйн гарчиг"),
      t("priceLabel", "Үнийн шошго"),
      ta("priceNote", "Үнийн тэмдэглэл"),
      t("submitLabel", "Илгээх товч"),
      t("successTitle", "Амжилтын гарчиг"),
      ta("successText", "Амжилтын мессеж", "{name} — захиалагчийн нэрээр солигдоно"),
      t("newBookingLabel", "Шинэ захиалгын товч"),
      t("metaTitle", "Хөтчийн табын нэр"),
      ta("metaDescription", "Хайлтын тайлбар (SEO)"),
    ],
  },
  {
    key: "seo",
    title: "SEO / хуваалцах",
    description: "Google хайлт, Facebook хуваалцах үед гарах текст.",
    previewHref: "/",
    fields: [t("title", "Сайтын нэр (хөтчийн таб)"), ta("description", "Хайлтын тайлбар"), ta("ogDescription", "Хуваалцах үеийн тайлбар")],
  },
];

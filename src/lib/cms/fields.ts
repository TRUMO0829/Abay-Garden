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
      { name: "phone2", label: "Хоёр дахь утас (зөвхөн цифр)", kind: "phone", hint: "хоосон бол харагдахгүй" },
      t("phone2Display", "Хоёр дахь утас (харагдах хэлбэр)", "жишээ: 8074-5745"),
      { name: "email", label: "Имэйл", kind: "email" },
      { name: "facebook", label: "Facebook холбоос", kind: "url" },
      t("facebookLabel", "Facebook холбоосын бичвэр"),
      ta("address", "Оффисын хаяг"),
      { name: "messengerUrl", label: "Messenger холбоос", kind: "url", hint: "хоосон бол хөвөгч товч нуугдана" },
      t("messengerLabel", "Messenger товчны бичвэр"),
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
    title: "Туршлага — тоон үзүүлэлт",
    description: "Туршлага хуудасны дээд хэсэг: устгасан талбайн статистик.",
    previewHref: "/turshlaga",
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
      t("reportTitle", "Ажлын тайлангийн гарчиг", "жишээ: 2025 оны ажлын тайлан"),
      {
        name: "reportItems",
        label: "Ажлын тайлангийн тоонууд",
        kind: "list",
        itemLabel: "Тоо",
        max: 8,
        itemFields: [t("value", "Тоо", "жишээ: 3500 га"), t("text", "Тайлбар")],
      },
    ],
  },
  {
    key: "services",
    title: "Үйлчилгээ хуудас",
    description: "Үйлчилгээний картууд (/uilchilgee).",
    previewHref: "/uilchilgee",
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
    title: "Үнэ хуудас — үнийн жагсаалт",
    description: "Үнийн жагсаалт, түрээс, орон нутгийн мэдээлэл (/une).",
    previewHref: "/une",
    fields: [
      t("eyebrow", "Жижиг гарчиг (хуудасны дээд хэсэгт)"),
      t("subtitle", "Үнийн хүснэгтийн дээрх тайлбар"),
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
      t("orgTitle", "Байгууллагын үнийн саналын гарчиг"),
      ta("orgSubtitle", "Байгууллагын үнийн саналын тайлбар"),
      {
        name: "orgItems",
        label: "Байгууллага, том талбайн үнэ",
        kind: "list",
        itemLabel: "Үйлчилгээ",
        max: 20,
        itemFields: [
          t("label", "Үйлчилгээ"),
          t("unit", "Хэмжих нэгж"),
          { name: "priceMnt", label: "Нэгж үнэ (₮, НӨАТ-гүй)", kind: "number" },
          { name: "totalMnt", label: "НӨАТ-тай үнэ (₮)", kind: "number" },
        ],
      },
      t("orgNotesTitle", "Тэмдэглэлийн гарчиг"),
      {
        name: "orgNotes",
        label: "Мэдвэл зохих",
        kind: "list",
        itemLabel: "Тэмдэглэл",
        max: 10,
        itemFields: [ta("text", "Тэмдэглэл")],
      },
    ],
  },
  {
    key: "branches",
    title: "Нүүр — салбарууд",
    description: "Салбар, бүс бүрийн утас; шарилж устгалын салбаруудын жагсаалт.",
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
      t("outletsTitle", "Шарилж устгалын салбаруудын гарчиг"),
      {
        name: "outlets",
        label: "Шарилж устгалын салбарууд (утасгүй)",
        kind: "list",
        itemLabel: "Салбар",
        max: 40,
        itemFields: [t("name", "Нэр / байршил")],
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
      ta("sprayNote", "Цацалтын тэмдэглэл", "Зөвхөн «Бодис цацуулах»-ыг сонгоход хураангуйд харагдана"),
      t("submitLabel", "Илгээх товч"),
      t("successTitle", "Амжилтын гарчиг"),
      ta("successText", "Амжилтын мессеж", "{name} — захиалагчийн нэрээр солигдоно"),
      t("newBookingLabel", "Шинэ захиалгын товч"),
      t("secondSprayTitle", "2-р цацалтын саналын гарчиг"),
      ta("secondSprayText", "2-р цацалтын санал", "{date} — санал болгох огноогоор солигдоно"),
      t("secondSprayCta", "2-р цацалтын товч"),
      { name: "secondSprayGapDays", label: "1-р цацалтаас хойш хэдэн хоног", kind: "number", hint: "40–45 зөвлөдөг" },
      t("metaTitle", "Хөтчийн табын нэр"),
      ta("metaDescription", "Хайлтын тайлбар (SEO)"),
    ],
  },
  {
    key: "seo",
    title: "SEO / хуваалцах",
    description: "Google хайлт, Facebook хуваалцах үед гарах текст.",
    previewHref: "/",
    fields: [
      t("title", "Сайтын нэр (хөтчийн таб)"),
      ta("description", "Хайлтын тайлбар"),
      ta("ogDescription", "Хуваалцах үеийн тайлбар"),
      t("googleVerification", "Google Search Console код", "content=\"...\" доторх утга; хоосон байж болно"),
    ],
  },
  {
    key: "calculator",
    title: "Үнэ хуудас — тооцоолуур",
    description: "Талбайн хэмжээгээр урьдчилсан үнэ бодох хэсэг ба тооцооны үнүүд.",
    previewHref: "/une#calculator",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      ta("intro", "Тайлбар"),
      { name: "unitAreaM2", label: "Нэгж талбай (м²)", kind: "number", hint: "үнэ энэ талбай тутамд — 700" },
      { name: "chemicalPerUnitMnt", label: "1 цацалтын бодис, нэгж тутамд (₮)", kind: "number" },
      { name: "laborPerUnitMnt", label: "Манай багийн хөлс, 1 цацалт, нэгж тутамд (₮)", kind: "number" },
      { name: "toolPriceMnt", label: "Цацах багажны үнэ (₮)", kind: "number" },
      { name: "defaultAreaM2", label: "Анхны талбай (м²)", kind: "number" },
      ta("note", "Доорх тэмдэглэл"),
    ],
  },
  {
    key: "testimonials",
    title: "Туршлага — сэтгэгдэл",
    description: "Үйлчлүүлэгчийн жинхэнэ сэтгэгдэл. Хоосон бол хэсэг нуугдана.",
    previewHref: "/turshlaga#testimonials",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      {
        name: "items",
        label: "Сэтгэгдлүүд",
        kind: "list",
        itemLabel: "Сэтгэгдэл",
        max: 12,
        itemFields: [
          t("name", "Нэр"),
          t("place", "Байршил", "жишээ: БЗД — хоосон байж болно"),
          ta("text", "Сэтгэгдэл"),
          { name: "rating", label: "Үнэлгээ (1–5)", kind: "number" },
        ],
      },
    ],
  },
  {
    key: "gallery",
    title: "Туршлага — хийсэн ажлын постер",
    description: "Постеруудын хэсгийн гарчиг. Постерыг «Постер, файл» табаас нэмнэ. Постергүй бол хэсэг нуугдана.",
    previewHref: "/turshlaga",
    fields: [t("eyebrow", "Жижиг гарчиг"), t("title", "Гарчиг"), t("subtitle", "Дэд гарчиг")],
  },
  {
    key: "documents",
    title: "Үнэ хуудас — лабораторийн тайлан",
    description: "Тайлан, дүгнэлтийн хэсгийн гарчиг. PDF-ийг «Постер, файл» табаас нэмнэ. Файлгүй бол нуугдана.",
    previewHref: "/une#documents",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      ta("subtitle", "Тайлбар"),
      t("downloadLabel", "Татах товчны бичвэр"),
    ],
  },
  {
    key: "rental",
    title: "Түрээсийн хуудас",
    description: "/turees хуудасны текст. Төхөөрөмж, үнэ нь «Нүүр — үнэ» хэсгийн түрээсийн жагсаалтаас.",
    previewHref: "/turees",
    fields: [
      t("title", "Гарчиг"),
      ta("intro", "Тайлбар"),
      t("submitLabel", "Илгээх товч"),
      t("successTitle", "Амжилтын гарчиг"),
      ta("successText", "Амжилтын мессеж", "{name} — захиалагчийн нэрээр солигдоно"),
      t("linkLabel", "Үнэ хуудасны түрээсийн карт дээрх холбоос"),
      t("metaTitle", "Хөтчийн табын нэр"),
      ta("metaDescription", "Хайлтын тайлбар (SEO)"),
    ],
  },
  {
    key: "chemical",
    title: "Үнэ хуудас — бодисын мэдээлэл",
    description: "Шарилжны бодисын дэлгэрэнгүй: үр дүн, хугацаа, аюулгүй байдал, хэрэглээ.",
    previewHref: "/une#chemical",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      ta("intro", "Танилцуулга"),
      {
        name: "items",
        label: "Мэдээллийн картууд",
        kind: "list",
        itemLabel: "Карт",
        max: 12,
        itemFields: [t("title", "Гарчиг"), ta("text", "Тайлбар")],
      },
    ],
  },
  {
    key: "sprayer",
    title: "Үнэ хуудас — цацах багаж",
    description: "Бодисоо өөрөө цацах багажны карт.",
    previewHref: "/une#sprayer",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Нэр"),
      ta("text", "Тайлбар"),
      { name: "priceMnt", label: "Үнэ (₮)", kind: "number" },
      {
        name: "features",
        label: "Онцлог",
        kind: "list",
        itemLabel: "Онцлог",
        max: 10,
        itemFields: [t("text", "Онцлог", "жишээ: 16 литрийн сав")],
      },
      { name: "imageUrl", label: "Зургийн URL", kind: "url", hint: "«Постер, файл» табаас зураг оруулаад URL-ийг хуулж тавина; хоосон бол дүрс тэмдэг" },
      t("buyLabel", "Захиалах товч"),
      t("rentLabel", "Түрээслэх товч"),
    ],
  },
  {
    key: "pages",
    title: "Хуудсуудын SEO",
    description: "Үйлчилгээ, Туршлага, Үнэ хуудсуудын хөтчийн табын нэр, хайлтын тайлбар.",
    previewHref: "/",
    fields: [
      t("servicesTitle", "Үйлчилгээ — табын нэр"),
      ta("servicesDescription", "Үйлчилгээ — хайлтын тайлбар"),
      t("experienceTitle", "Туршлага — табын нэр"),
      ta("experienceDescription", "Туршлага — хайлтын тайлбар"),
      t("pricingTitle", "Үнэ — табын нэр"),
      ta("pricingDescription", "Үнэ — хайлтын тайлбар"),
    ],
  },
  {
    key: "about",
    title: "Туршлага — бидний тухай",
    description: "Байгууллагын түүх, хамрах хүрээ, «Шарилжгүй гудамж» төсөл (/turshlaga).",
    previewHref: "/turshlaga",
    fields: [
      t("eyebrow", "Жижиг гарчиг"),
      t("title", "Гарчиг"),
      ta("intro", "Танилцуулга"),
      {
        name: "timeline",
        label: "Түүх",
        kind: "list",
        itemLabel: "Үе",
        max: 10,
        itemFields: [t("year", "Он", "жишээ: 2022–2023"), ta("text", "Тайлбар")],
      },
      t("projectTitle", "Төслийн гарчиг"),
      ta("projectText", "Төслийн тайлбар"),
    ],
  },
];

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
import { SERVICE_IDS } from "@/lib/validation";

const text = (max = 300) => z.string().trim().min(1, "Хоосон байж болохгүй").max(max);
const optionalText = (max = 300) => z.string().trim().max(max);
const longText = (max = 2000) => text(max);
const priceMnt = z.coerce.number().int().min(0).max(1_000_000_000);
const phoneDigits = z.string().regex(/^\d{6,8}$/, "Зөвхөн цифр, 6–8 орон");
const intIn = (min: number, max: number) => z.coerce.number().int().min(min).max(max);

/** Хууль/бодлогын хуудас: монгол хэсэг, дараа нь англи хэсэг (Meta шалгагчид зориулж). */
const legalSections = z.array(z.object({ heading: text(160), text: longText(2000) })).min(1).max(12);
const legalDoc = z.object({
  metaTitle: text(80),
  title: text(160),
  /** жишээ: «Шинэчилсэн: 2026-12-13» */
  updated: text(60),
  intro: longText(1000),
  sections: legalSections,
  enTitle: text(160),
  enUpdated: text(60),
  enIntro: longText(1000),
  enSections: legalSections,
});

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
    /** Хоёр дахь утас. Хоосон бол харагдахгүй. */
    phone2: z.union([z.literal(""), phoneDigits]),
    phone2Display: optionalText(30),
    email: z.string().trim().email("Имэйл буруу"),
    facebook: z.string().trim().url("Холбоос буруу"),
    facebookLabel: text(),
    address: longText(500),
    /** Хөвөгч "Messenger-ээр бичих" товчны холбоос. Хоосон бол товч нуугдана. */
    messengerUrl: z.union([z.literal(""), z.string().trim().url("Холбоос буруу")]),
    messengerLabel: text(40),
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
    /** Тухайн оны ажлын тайлан (тусдаа блок). Хоосон бол нуугдана. */
    reportTitle: text(120),
    reportItems: z.array(z.object({ value: text(40), text: text(200) })).max(8),
  }),
  services: z.object({
    eyebrow: text(80),
    title: text(160),
    items: z
      .array(
        z.object({
          title: text(100),
          text: longText(500),
          /** Захиалгын үйлчилгээний id — карт сонгоод «Захиалга өгөх» дарахад /zahialga?service=<id>. Хоосон бол сонгогдохгүй. */
          bookingService: z.union([z.literal(""), z.enum(SERVICE_IDS)]),
          /** Картын доорх үнэ. Хоосон бол booking.servicePrices-ээс автоматаар. */
          price: optionalText(160).optional(),
        }),
      )
      .min(1)
      .max(8),
    selectHint: optionalText(200),
    bookLabel: text(60),
    selectedLabel: text(40),
    /** Картын үнийн мөрийн жижиг шошго */
    priceLabel: optionalText(40).default("Үнэ"),
  }),
  pricing: z.object({
    eyebrow: text(80),
    title: text(160),
    subtitle: optionalText(200),
    items: z.array(z.object({ label: text(120), priceMnt })).max(20),
    regionalTitle: text(100),
    /** Хоосон бол харуулахгүй */
    regionalNote: optionalText(400),
    /** Орон нутагт үйлчилгээ тус бүр; `priceMnt` 0 бол үнэ харуулахгүй (зөвхөн нэр) */
    regionalItems: z.array(z.object({ label: text(160), priceMnt })).max(20),
    /** Байгууллага, том талбайн үнийн санал (эцсийн үнэ). Хоосон бол хүснэгт нуугдана. */
    orgTitle: text(160),
    orgSubtitle: optionalText(300),
    orgItems: z
      .array(z.object({ label: text(160), unit: text(120), priceMnt }))
      .max(20),
    /** Хүснэгтийн доорх «Мэдвэл зохих» тэмдэглэлүүд */
    orgColService: text(40),
    orgColUnit: text(40),
    orgColPrice: text(40),
    orgNotesTitle: text(80),
    orgNotes: z.array(z.object({ text: text(300) })).max(10),
  }),
  branches: z.object({
    eyebrow: text(80),
    title: text(160),
    /** `regions` — газрын зураг дээр тодруулах аймгууд, таслалаар: "Орхон, Булган, Хөвсгөл" (нэрс: lib/mongolia-map AIMAG_NAMES) */
    items: z.array(z.object({ name: text(100), phone: z.union([z.literal(""), phoneDigits]), regions: optionalText(200) })).max(20),
    /** Утасгүй салбарын картанд утасны оронд */
    noPhoneLabel: optionalText(60),
    mapHint: optionalText(200),
    /** Шарилж устгалын салбарууд (зөвхөн нэр/байршил, утасгүй). Хоосон бол дэд хэсэг нуугдана. */
    outletsTitle: text(120),
    /** `district` — Улаанбаатарын газрын зураг дээр тодруулах дүүрэг (lib/ub-map UB_DISTRICT_NAMES: Баянзүрх, Сонгинохайрхан …) */
    /** `khoroo` — заавал биш; 0/хоосон = мэдэхгүй. Байвал салбар сонгоход тухайн хорооны бүс онцлогдоно */
    outlets: z.array(z.object({ name: text(100), district: optionalText(40), khoroo: intIn(0, 99).optional() })).max(40),
    outletsMapHint: optionalText(200),
    /** Газрын зургийн томруулах товчнууд */
    mapZoomIn: text(40),
    mapZoomOut: text(40),
    mapZoomCenter: text(40),
    mapZoomReset: text(40),
    mapPanHint: optionalText(200),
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
    /** /nuutslal, /ugugdul-ustgah холбоосын шошго */
    privacyLabel: text(60),
    deletionLabel: text(60),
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
    /** Зөвхөн бодис цацуулах үйлчилгээнд хураангуйд нэмж харуулна */
    sprayNote: longText(300),
    submitLabel: text(40),
    successTitle: text(120),
    /** `{name}` = захиалагчийн нэр */
    successText: longText(500),
    newBookingLabel: text(60),
    /** 2-р цацалтын санал (амжилтын дэлгэц). `{date}` = санал болгох огноо */
    secondSprayTitle: text(120),
    secondSprayText: longText(400),
    secondSprayCta: text(60),
    /** 1-р цацалтаас хойш хэдэн хоногийн дараа (CTO: 40) */
    secondSprayGapDays: intIn(1, 120),
    /** Цаг агаарын анхааруулга (spray, self үйлчилгээнд: огноо сонгох алхам, амжилтын дэлгэц). Хоосон бол нуух */
    weatherNoticeTitle: optionalText(80),
    weatherNoticeText: optionalText(400),
    /** Цаг агаарын анхааруулга харагдах үйлчилгээнүүд (`service` = ServiceId: spray, self, mow, lawn, tree, pest, haul) */
    weatherNoticeServices: z.array(z.object({ service: text(20) })).max(10),
    /** Үйлчилгээ бүрийн үнийн мэдээлэл (`service` = үйлчилгээний id: mow, lawn, tree …). Сонгох жагсаалт ба хураангуйд. */
    servicePrices: z.array(z.object({ service: text(20), text: text(240) })).max(12),
    /** Хураангуйн доорх «Мэдвэл зохих» — тэмдэглэлүүд нь pricing.orgNotes-оос */
    orgLinkLabel: text(80),
    /** Хаягийн дүүрэг/аймгийн сонголт (dropdown). `group` = optgroup ("Улаанбаатар", "Орон нутаг") */
    regionLabel: text(60),
    regionPlaceholder: text(60),
    regions: z.array(z.object({ group: text(60), name: text(80) })).min(1).max(40),
    /**
     * Үйлчилгээ бүрийн онлайн үнийн дүрэм (100% урьдчилгаа). spray/self нь `calculator`-аар бодогдоно, энд орохгүй.
     * Тооцоо: lib/pricing.ts → quoteBooking(). `quantity` = м² (mow, lawn, haul) эсвэл ширхэг (tree, pest), lib/pricing SERVICE_UNIT.
     * quantity < bulkFromQty: ceil(quantity / blockSize) × blockPriceMnt; ≥ bulkFromQty (0 = үгүй): quantity × bulkPerUnitMnt.
     */
    priceRules: z
      .array(
        z.object({
          service: text(20),
          blockSize: intIn(1, 1_000_000),
          blockPriceMnt: priceMnt,
          bulkFromQty: intIn(0, 10_000_000),
          bulkPerUnitMnt: priceMnt,
        }),
      )
      .max(12),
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
    /** Талбай ≥ discountMinAreaM2 бол бодис + ажлын хөлснөөс discountPercent% хямдрал (0 = хямдралгүй) */
    discountMinAreaM2: intIn(0, 10_000_000),
    discountPercent: intIn(0, 90),
    discountLabel: optionalText(160),
    /** Тооцоолуурын шошгууд (/une ба /zahialga хоёулаа) */
    areaLabel: text(60),
    spraysLabel: text(60),
    /** "2 удаа" — тооны дараах үг */
    sprayUnit: text(20),
    whoLabel: text(60),
    crewLabel: text(60),
    selfLabel: text(60),
    toolLabel: text(60),
    chemicalLabel: text(40),
    laborLabel: text(40),
    toolLineLabel: text(40),
    discountLineLabel: text(40),
    totalLabel: text(40),
    /** /zahialga — тооцоолуурын картын гарчиг, үнэ тооцохгүй үйлчилгээний бичвэр, хураангуйн үнийн шошго */
    bookingTitle: text(60),
    noEstimateText: longText(300),
    estimateLabel: text(60),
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
    /** Постер байхгүй үед */
    emptyText: optionalText(200),
    /** Фэйсбүүкээс татсан постерын холбоос */
    facebookLinkLabel: text(40),
    /** Бичвэргүй постын гарчиг */
    facebookFallbackTitle: text(120),
  }),
  /** Лабораторийн тайлан, гэрчилгээ — файлууд cms_media (kind=document)-оос */
  documents: z.object({
    eyebrow: text(80),
    title: text(160),
    subtitle: optionalText(300),
    downloadLabel: text(40),
  }),
  /** Тусдаа хуудсуудын хөтчийн табын нэр, хайлтын тайлбар (хуудасны гарчиг нь тухайн хэсгийн eyebrow/title) */
  pages: z.object({
    servicesTitle: text(80),
    servicesDescription: longText(300),
    experienceTitle: text(80),
    experienceDescription: longText(300),
    /** /une хуудасны жижиг гарчиг */
    pricingEyebrow: text(80),
    pricingTitle: text(80),
    pricingDescription: longText(300),
  }),
  /** /une — бодисын дэлгэрэнгүй мэдээлэл */
  chemical: z.object({
    eyebrow: text(80),
    title: text(160),
    intro: longText(800),
    items: z.array(z.object({ title: text(100), text: longText(1000) })).max(12),
  }),
  /** /une — өөрөө цацах багаж (бүтээгдэхүүний карт) */
  sprayer: z.object({
    eyebrow: text(80),
    title: text(120),
    text: longText(800),
    priceMnt,
    /** Онцлог (жишээ: багтаамж, материал). Хоосон бол жагсаалт харагдахгүй. */
    features: z.array(z.object({ text: text(160) })).max(10),
    /** Багажны зураг — «Постер, файл» табаас оруулсан зургийн URL. Хоосон бол дүрс тэмдэг. */
    imageUrl: z.union([z.literal(""), z.string().trim().url("Холбоос буруу")]),
    buyLabel: text(60),
  }),
  /** /zahialga — маягт, хуанли, хураангуй, алдааны бичвэрүүд. `{phone}` = компанийн утас */
  bookingForm: z.object({
    nameLabel: text(40),
    namePlaceholder: optionalText(60),
    phoneLabel: text(40),
    phonePlaceholder: optionalText(30),
    areaLabel: text(60),
    optionalLabel: text(40),
    addressLabel: text(60),
    addressPlaceholder: optionalText(120),
    noteLabel: text(60),
    notePlaceholder: optionalText(160),
    summaryService: text(40),
    summaryDate: text(40),
    summarySlot: text(40),
    notSelected: text(40),
    selectPrompt: text(160),
    sendingLabel: text(40),
    bookingNumberLabel: text(60),
    legendOpen: text(40),
    legendFew: text(40),
    legendFull: text(60),
    calendarLoading: text(120),
    calendarError: text(160),
    retryLabel: text(40),
    pickDateFirst: text(120),
    errorValidation: text(200),
    errorSlotFull: text(200),
    errorDayClosed: text(200),
    errorRateLimited: text(200),
    errorServer: longText(300),
    errorNetwork: longText(300),
    /** Хороо сонголт (zones.districts-д байгаа дүүрэгт л гарна). Сонголт: "{n}-р хороо" */
    khorooLabel: text(40),
    khorooPlaceholder: text(60),
    khorooOption: text(40),
    /** Бүсийн нэртэй сонголт; бүс олдохгүй бол `khorooOption` */
    khorooOptionZone: text(60),
    /** Модны тоо (tree, pest үйлчилгээ) */
    treeCountLabel: text(60),
    quantityRequired: text(160),
    errorPaymentUnavailable: longText(300),
    /** Үнийн дүрэм ороогүй үйлчилгээ (priceRules.blockPriceMnt = 0): хураангуйд дүнгийн оронд. Онлайн төлбөр асаалттай үед захиалга `no_price` алдаа өгнө. */
    noPriceText: text(160),
    /** Хураангуйн үйлчилгээний мөрөнд: `{n}` = ачилтын тоо (haul) */
    loadsText: optionalText(40),
    errorNoPrice: longText(300),
  }),
  /**
   * Хорооны бүсчлэл (админд баг хуваарилах). Захиалагч дүүрэг → хороо сонгоход сервер `zone`-г тооцно (lib/zones.ts).
   * `districts` — хороо сонгуулах дүүргүүд (booking.regions-ийн `name`-тэй ижил), `map.khoroos` — "15, 16, 17" эсвэл "15-20"; хоосон бол тухайн дүүрэг/аймаг бүхэлдээ (аймагт).
   */
  zones: z.object({
    list: z.array(z.object({ id: intIn(1, 99), name: text(160) })).max(60),
    districts: z.array(z.object({ region: text(80), khorooCount: intIn(1, 99) })).max(20),
    map: z.array(z.object({ zone: intIn(1, 99), region: text(80), khoroos: optionalText(400) })).max(200),
  }),
  /** Онлайн төлбөр (Moni, PocketZero — зээлээр 100% төлөх). Нийлүүлэгчийн нэр/тайлбар энд, түлхүүр зөвхөн .env.local */
  payment: z.object({
    title: text(120),
    intro: longText(400),
    providerLabel: text(80),
    providers: z.array(z.object({ id: z.enum(["moni", "pocketzero"]), name: text(60), description: optionalText(200) })).max(4),
    amountLabel: text(60),
    payButtonLabel: text(60),
    qrHint: longText(300),
    openAppLabel: text(60),
    waitingText: longText(300),
    holdText: longText(300),
    paidTitle: text(120),
    paidText: longText(400),
    failedText: longText(300),
    expiredText: longText(300),
    retryLabel: text(40),
    unavailableText: longText(300),
  }),
  /** /turshlaga — байгууллагын түүх, хамрах хүрээ, «Шарилжгүй гудамж» төсөл */
  about: z.object({
    eyebrow: text(80),
    title: text(160),
    intro: longText(800),
    timeline: z.array(z.object({ year: text(20), text: longText(400) })).max(10),
    projectTitle: text(120),
    projectText: longText(600),
  }),
  /** /nuutslal — Нууцлалын бодлого (Meta/Messenger app-д нийтэд нээлттэй URL). Текстэд {email}, {phone} = company. Монгол + англи. */
  privacy: legalDoc,
  /** /ugugdul-ustgah — Өгөгдөл устгах заавар (Meta «Data deletion instructions URL»). */
  dataDeletion: legalDoc,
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
    phone2: "",
    phone2Display: "",
    email: "operator.shariljustgal@gmail.com",
    facebook: "https://www.facebook.com/sharilj.ustgal",
    facebookLabel: "Фэйсбүүк: Шарилж устгал",
    address:
      "УБ хот, СБД 8-р хороо, Монголын залуучуудын холбоо, 314 тоот (Спортын төв ордны хажууд)",
    messengerUrl: "https://m.me/sharilj.ustgal",
    messengerLabel: "Мессенжерээр бичих",
  },
  header: {
    ctaLabel: "Захиалах",
    nav: [
      { href: "/uilchilgee", label: "Үйлчилгээ" },
      { href: "/turshlaga", label: "Туршлага" },
      { href: "/une", label: "Бодисны тайлбар" },
      { href: "/#branches", label: "Салбарууд" },
      { href: "#contact", label: "Холбоо барих" },
    ],
  },
  hero: {
    badge: "2027 оны урьдчилсан захиалга нээлттэй",
    headline: "Шарилжгүй гудамж, ногоон зүлэгтэй хашаа",
    intro:
      "Монголын анхны шарилж устгалын мэргэжлийн байгууллага. 9 дүүрэг, 21 аймагт хог ургамал, шарилжийг багасгаж, ногоон зүлэгний хүртээмжийг нэмэгдүүлж байна.",
    primaryCta: "Өдөр, цагаа сонгож захиалах",
    callPrefix: "Залгах:",
    factsTitle: "Бодисын үр дүн ба баталгаа",
    facts: [
      {
        value: "100%",
        text: "1-р цацалтаар тухайн жилийн шарилж бүрэн үхнэ. Үлдсэн үндэс, үрнээс 90% нь дахин соёолдог тул 2-р цацалт хийнэ.",
      },
      {
        value: "5%",
        text: "2-р цацалтаар дахин ургасан шарилж бүрэн устаж, ердөө 5% л ургана. Хашаа, гудамжинд хог ургамал маш бага үлдэнэ.",
      },
      {
        value: "40",
        text: "хоногийн зайтай 2 удаа цацна. Шарилжны идэвхтэй ургах үе болох 5/25 – 9/10-ны хооронд.",
      },
      {
        value: "2",
        text: "итгэмжлэгдсэн улсын лабораторийн шинжилгээний тайлан, байгаль орчны үнэлгээний дүгнэлттэй.",
      },
    ],
    factsNote:
      "Хүний эрүүл мэндэд сөрөг нөлөөгүй, олон улсын шаардлага хангасан бодис. Монголын анхны, эргэх холбоотой шарилж устгалын мэргэжлийн байгууллага — 2025 оноос 2,489,000 м² талбайг цэвэрлэсэн туршлагатай.",
  },
  stats: {
    eyebrow: "Туршлага · 2025–2026 оны ажлын тойм",
    title: "Хамтдаа цэвэрлэж, ногоон орчин бүрдүүллээ",
    totalLabel: "Нийт устгасан талбай",
    totalValue: "2,489,000 м²",
    items: [
      { label: "Эрдэнэт хот", value: "1,524,000 м²" },
      { label: "Бодис цацалт", value: "653,000 м²" },
      { label: "Өвс, шарилж хадалт", value: "172,000 м²" },
      { label: "Булган хот", value: "140,000 м²" },
    ],
    reportTitle: "2025 оны ажлын тайлан",
    reportItems: [
      { value: "3500 га", text: "талбайд шарилж устгалын ажил гүйцэтгэв." },
      { value: "2168 га", text: "Эрдэнэт хотод гудамж хоорондын шарилжийг хадах үйлчилгээ үзүүлэв." },
      { value: "900+ айл", text: "Улаанбаатар хотод хадах болон шарилж устгалын бодис цацах үйлчилгээ үзүүлэв." },
      { value: "200+ айл", text: "14 аймагт шарилж устгалын бодис худалдаалав." },
    ],
  },
  services: {
    eyebrow: "Үйлчилгээ",
    title: "Бидний хийдэг ажил",
    items: [
      {
        title: "Шарилжны бодис цацуулах",
        text: "Манай баг улирлын 2 удаагийн цацалтаар шарилжийг үндсээр нь устгана.",
        bookingService: "spray",
      },
      {
        title: "Бодис авах (өөрөө цацах)",
        text: "2 удаагийн цацалтын бодисыг аваад өөрөө цацна. Цацах багажийг бодистой хамт авах боломжтой.",
        bookingService: "self",
      },
      { title: "Хадах", text: "Хашаа, гудамжны өвс, шарилжийг хадна.", bookingService: "mow" },
      { title: "Зүлэг тарих", text: "Хашаа, гудамжинд ногоон зүлэг тарьж, засаж арчилна. Бүх материал манайхаас.", bookingService: "lawn" },
      {
        title: "Мод засах",
        text: "Модны мөчир тайрч, хэлбэржүүлж, цэвэрлэгээ хийнэ. Өвлийн улиралд ч ажиллана.",
        bookingService: "tree",
      },
      {
        title: "Модны шавжны бодис цацалт",
        text: "Модыг шавжнаас хамгаалах бодис цацна. Үнийг модны тоогоор тооцно.",
        bookingService: "pest",
      },
      {
        title: "Өвсний хаягдал зөөвөрлөх",
        text: "Хадсан өвс, хаягдлыг ачиж зөөвөрлөнө. 1 ачилт (0.07 га = 700 м²) — 120,000₮.",
        bookingService: "haul",
      },
    ],
    selectHint: "Үйлчилгээгээ сонгоод «Захиалга өгөх» дарна уу.",
    bookLabel: "Захиалга өгөх",
    selectedLabel: "Сонгосон",
    priceLabel: "Үнэ",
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
    regionalTitle: "Орон нутагт",
    regionalNote: "14 аймагт төлөөлөгчтэй. Бусад газарт бодисыг унаанд тавьж илгээнэ.",
    regionalItems: [],
    orgTitle: "Байгууллага, том талбайн үнийн санал",
    orgSubtitle:
      "Хэрэгцээт үйлчилгээгээ сонгон м²-аар үнэлүүлж, урт хугацааны хамтын ажиллагаанд урьж байна. Үнэ 1 удаагийн үнэлгээ.",
    orgItems: [
      { label: "Өвс, шарилж хадалт", unit: "700 м²", priceMnt: 253_000 },
      { label: "Өвс, шарилж хадалт", unit: "1 м² (10,000 м²-ээс дээш)", priceMnt: 316 },
      { label: "Шарилж устгалын бодис (захиалагч өөрөө цацна)", unit: "700 м² талбайд 1 тун, 1 удаа", priceMnt: 77_000 },
      { label: "Шарилж устгалын бодис цацах (бодис манайхаас)", unit: "700 м² талбайд 1 удаа", priceMnt: 143_000 },
      { label: "Шарилж устгалын бодис цацах", unit: "1 м² (10,000 м²-ээс дээш)", priceMnt: 82 },
      { label: "Зүлэг тарих (бүх материал манайхаас)", unit: "1 м²", priceMnt: 27_830 },
      { label: "Мод засах", unit: "1 м³", priceMnt: 3_795 },
      { label: "Модны тогоон дахь шарилжны ургалтыг зогсоох", unit: "1 ш мод", priceMnt: 11_638 },
      { label: "Модны тогоон дахь шарилжны ургалтыг зогсоох", unit: "1 м", priceMnt: 13_915 },
      { label: "«Шарилжгүй гудамж» төсөл (бодис цацах), нийт хураамж", unit: "1 хашааны урд болон ар хэсэг", priceMnt: 25_300 },
    ],
    orgColService: "Үйлчилгээ",
    orgColUnit: "Хэмжих нэгж",
    orgColPrice: "Үнэ",
    orgNotesTitle: "Мэдвэл зохих",
    orgNotes: [
      { text: "Зөвхөн өөрт хэрэгтэй үйлчилгээ, давтамжаа сонгох бүрэн боломжтой. Бүгдийг бус, чухлыг." },
      { text: "Үнэ 1 удаагаар тооцоологдсон бөгөөд сонгосон давтамжаас хамаарч үржигдэнэ." },
      { text: "Үйлчилгээ үзүүлэх гол хугацаа: 5 сарын 1 – 9 сарын 30." },
      { text: "Шарилж устгалын бодисыг 5 сарын 25 – 9 сарын 10 хооронд 40 хоногийн зайтай 2 удаа цацах нь зохимжтой." },
    ],
  },
  branches: {
    eyebrow: "Салбарууд",
    title: "Танд ойр салбар",
    items: [
      { name: "Улаанбаатар (төв оффис)", phone: "72024040", regions: "Улаанбаатар" },
      { name: "Дархан, Сэлэнгэ", phone: "80972244", regions: "Дархан-Уул, Сэлэнгэ" },
      { name: "Эрдэнэт, Булган", phone: "86146622", regions: "Орхон, Булган" },
      { name: "Хөвсгөл", phone: "86146622", regions: "Хөвсгөл" },
      { name: "Завхан, Улиастай", phone: "89566619", regions: "Завхан" },
      { name: "Төв аймаг, Заамар сум", phone: "99898681", regions: "Төв" },
      { name: "Сүхбаатар, Баруун-Урт", phone: "99063883", regions: "Сүхбаатар" },
      { name: "Дорнод аймаг", phone: "", regions: "Дорнод" },
      { name: "Өвөрхангай аймаг", phone: "", regions: "Өвөрхангай" },
    ],
    noPhoneLabel: "Байршилтай",
    mapHint: "Салбар дээр дарж хамрах нутгийг газрын зургаас харна уу.",
    outletsTitle: "Шарилж устгалын салбарууд",
    outletsMapHint: "Салбар дээр дарж байршлыг Улаанбаатарын газрын зургаас харна уу.",
    mapZoomIn: "Томруулах",
    mapZoomOut: "Жижигрүүлэх",
    mapZoomCenter: "Хотын төв",
    mapZoomReset: "Бүтэн зураг",
    mapPanHint: "Томруулсан үед чирж зөөнө үү",
    outlets: [
      { name: "Налайх", district: "Налайх" },
      { name: "Зурагт эх нялхас", district: "Баянгол" },
      { name: "Орбит тойрог", district: "Сонгинохайрхан" },
      { name: "Яармаг эцэс", district: "Хан-Уул" },
      { name: "Монел", district: "Баянзүрх" },
      { name: "Баянзүрх товчоо", district: "Баянзүрх" },
      { name: "Хужирбулан", district: "Баянгол" },
      { name: "7 буудал", district: "Сонгинохайрхан" },
      { name: "Шар хад эцэс", district: "Баянзүрх" },
      { name: "Баянхошуу 7-р хороо", district: "Сонгинохайрхан" },
      { name: "Дамбын эцэс", district: "Сүхбаатар" },
      { name: "Толгойт хуучин эцэс", district: "Сонгинохайрхан" },
      { name: "Жанжин клуб", district: "Баянгол" },
      { name: "Шадивлан", district: "Сүхбаатар" },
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
    privacyLabel: "Нууцлалын бодлого",
    deletionLabel: "Өгөгдөл устгах",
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
    priceNote: "Төлөх дүнг таны оруулсан талбайн хэмжээ, модны тоогоор тооцсон.",
    sprayNote: "Шарилжийг бүрэн устгахын тулд 40 хоногийн зайтай 2 удаа цацна.",
    submitLabel: "Захиалга илгээх",
    successTitle: "Хүсэлт илгээгдлээ",
    successText: "Баярлалаа, {name}. Оператор тантай утсаар холбогдож захиалгыг баталгаажуулна.",
    newBookingLabel: "Шинэ захиалга өгөх",
    secondSprayTitle: "2-р цацалтаа одоо товлох уу?",
    secondSprayText:
      "Шарилжийг бүрэн устгахад 40 хоногийн зайтай 2 удаа цацна. Санал болгох огноо: {date}.",
    secondSprayCta: "2-р цацалт захиалах",
    secondSprayGapDays: 40,
    weatherNoticeTitle: "Цаг агаарын анхааруулга",
    weatherNoticeText:
      "Бороотой өдөр үйлчилгээ үзүүлэх боломжгүй тул ажлыг дараагийн бороогүй өдөр шилжүүлнэ. Шилжүүлэх тохиолдолд манай оператор тантай урьдчилан холбогдоно.",
    weatherNoticeServices: [
      { service: "spray" },
      { service: "self" },
      { service: "mow" },
      { service: "lawn" },
      { service: "tree" },
      { service: "pest" },
      { service: "haul" },
    ],
    servicePrices: [
      { service: "spray", text: "700 м² — 220,000₮ (2 удаагийн цацалт, бодис манайхаас)" },
      { service: "self", text: "700 м² — 132,000₮ (2 удаагийн бодис) · Цацах багаж 55,000₮" },
      { service: "mow", text: "700 м² — 253,000₮ · 10,000 м²-ээс дээш 1 м² — 316₮" },
      { service: "lawn", text: "Бүх материал манайхаас · 1 м² — 27,830₮" },
      { service: "tree", text: "1 м³ — 3,795₮ · модны тогоон дахь шарилж 1 ш — 11,638₮" },
      { service: "haul", text: "1 ачилт (0.07 га = 700 м²) — 120,000₮" },
    ],
    orgLinkLabel: "Байгууллага, том талбайн бүх үнэ →",
    regionLabel: "Дүүрэг / аймаг",
    regionPlaceholder: "Сонгоно уу",
    priceRules: [
      { service: "mow", blockSize: 700, blockPriceMnt: 253_000, bulkFromQty: 10_000, bulkPerUnitMnt: 316 },
      { service: "lawn", blockSize: 1, blockPriceMnt: 27_830, bulkFromQty: 0, bulkPerUnitMnt: 0 },
      { service: "tree", blockSize: 1, blockPriceMnt: 11_638, bulkFromQty: 0, bulkPerUnitMnt: 0 },
      // Модны шавжны бодис цацалт: 1 ширхэг модны үнэ хэрэглэгчээс ирээгүй (2026-12-13) — админаас оруулна. 0 = онлайн төлбөрөөр захиалах боломжгүй.
      { service: "pest", blockSize: 1, blockPriceMnt: 0, bulkFromQty: 0, bulkPerUnitMnt: 0 },
      // Өвсний хаягдал зөөвөрлөх: 1 ачилт = 700 м² (0.07 га) = 120,000₮; ачилт = ceil(м² / 700) (2026-12-17, CTO)
      { service: "haul", blockSize: 700, blockPriceMnt: 120_000, bulkFromQty: 0, bulkPerUnitMnt: 0 },
    ],
    regions: [
      { group: "Улаанбаатар", name: "Баянгол дүүрэг" },
      { group: "Улаанбаатар", name: "Баянзүрх дүүрэг" },
      { group: "Улаанбаатар", name: "Налайх дүүрэг" },
      { group: "Улаанбаатар", name: "Сонгинохайрхан дүүрэг" },
      { group: "Улаанбаатар", name: "Сүхбаатар дүүрэг" },
      { group: "Улаанбаатар", name: "Хан-Уул дүүрэг" },
      { group: "Улаанбаатар", name: "Чингэлтэй дүүрэг" },
      { group: "Орон нутаг", name: "Дархан-Уул аймаг" },
      { group: "Орон нутаг", name: "Сэлэнгэ аймаг" },
      { group: "Орон нутаг", name: "Орхон аймаг" },
      { group: "Орон нутаг", name: "Булган аймаг" },
      { group: "Орон нутаг", name: "Хөвсгөл аймаг" },
      { group: "Орон нутаг", name: "Завхан аймаг" },
      { group: "Орон нутаг", name: "Төв аймаг" },
      { group: "Орон нутаг", name: "Сүхбаатар аймаг" },
    ],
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
    discountMinAreaM2: 5000,
    discountPercent: 10,
    discountLabel: "5,000 м²-ээс дээш талбайд 10% хямдрал",
    areaLabel: "Талбайн хэмжээ (м²)",
    spraysLabel: "Цацалтын тоо",
    sprayUnit: "удаа",
    whoLabel: "Хэн цацах вэ?",
    crewLabel: "Манай баг цацна",
    selfLabel: "Өөрөө цацна",
    toolLabel: "Цацах багаж авах",
    chemicalLabel: "Бодис",
    laborLabel: "Ажлын хөлс",
    toolLineLabel: "Багаж",
    discountLineLabel: "Хямдрал",
    totalLabel: "Нийт",
    bookingTitle: "Үнийн тооцоолуур",
    noEstimateText: "Энэ үйлчилгээний үнийг талбай, ажлын хэмжээгээр утсаар тохиролцоно.",
    estimateLabel: "Урьдчилсан үнэ",
  },
  testimonials: {
    eyebrow: "Сэтгэгдэл",
    title: "Үйлчлүүлэгчид юу хэлэв",
    items: [],
  },
  gallery: {
    eyebrow: "Хийсэн ажлууд",
    title: "Бидний хийсэн ажлууд",
    subtitle: "Гудамж, хашаа, хотуудад хийсэн шарилж устгалын ажлууд.",
    emptyText: "Постерууд удахгүй нэмэгдэнэ.",
    facebookLinkLabel: "Фэйсбүүкт үзэх",
    facebookFallbackTitle: "Фэйсбүүк хуудсанд нийтэлсэн ажил",
  },
  documents: {
    eyebrow: "Баталгаа",
    title: "Лабораторийн тайлан, дүгнэлт",
    subtitle: "2 итгэмжлэгдсэн улсын лабораторийн шинжилгээ, байгаль орчны төлөв байдлын үнэлгээний дүгнэлт.",
    downloadLabel: "Татах",
  },
  pages: {
    servicesTitle: "Үйлчилгээ",
    servicesDescription: "Шарилжны бодис цацах, хадах, зүлэг тарих, мод засах үйлчилгээ.",
    experienceTitle: "Туршлага",
    experienceDescription: "2025 оноос хойш 2,489,000 м² талбайд шарилж устгасан. Бидний хийсэн ажлууд.",
    pricingEyebrow: "Бодис",
    pricingTitle: "Бодисны тайлбар",
    pricingDescription: "Шарилжны бодисын дэлгэрэнгүй мэдээлэл, өөрөө цацах багаж, тооцоолуур, баримт бичиг.",
  },
  chemical: {
    eyebrow: "Бодисын тухай",
    title: "Шарилжны бодис",
    intro:
      "Шарилж, хог ургамлыг үндсээр нь устгах бодис. Улиралд 40 хоногийн зайтай 2 удаа цацахад хог ургамал маш бага болно.",
    items: [
      {
        title: "Үр дүн",
        text: "1-р цацалтаар тухайн жилийн шарилж 100% үхэж, 90% нь дахин ургана. 2-р цацалтаар тэр ургалт бүрэн үхэж, ердөө 5% л дахин ургана.",
      },
      {
        title: "Цацах хугацаа",
        text: "5/25 – 9/10 хооронд, 40 хоногийн зайтай 2 удаа цацна.",
      },
      {
        title: "Аюулгүй байдал",
        text: "Хүний эрүүл мэндэд сөрөг нөлөөгүй, олон улсын шаардлага хангасан.",
      },
      {
        title: "Баталгаа",
        text: "Байгаль орчны төлөв байдлын үнэлгээний дүгнэлттэй, 2 итгэмжлэгдсэн улсын лабораторийн шинжилгээний тайлантай.",
      },
      {
        title: "Хэмжээ",
        text: "0.07 га (700 м²) талбайд 1 удаагийн бодис 66,000₮, жилийн 2 удаагийн бодис 132,000₮.",
      },
    ],
  },
  sprayer: {
    eyebrow: "Өөрөө цацах",
    title: "Бодис цацах багаж",
    text: "Бодисоо өөрөө цацах бол цацах багажийг бодистой хамт авах боломжтой.",
    priceMnt: 55_000,
    features: [],
    imageUrl: "",
    buyLabel: "Бодис + багаж захиалах",
  },
  bookingForm: {
    nameLabel: "Нэр",
    namePlaceholder: "Таны нэр",
    phoneLabel: "Утас",
    phonePlaceholder: "8800-0000",
    areaLabel: "Талбайн хэмжээ (м²)",
    optionalLabel: "(заавал биш)",
    addressLabel: "Дэлгэрэнгүй хаяг",
    addressPlaceholder: "Хороо/сум, гудамж, байр, тоот",
    noteLabel: "Нэмэлт тайлбар",
    notePlaceholder: "Орц, код, очих заавар, бусад хүсэлт…",
    summaryService: "Үйлчилгээ",
    summaryDate: "Өдөр",
    summarySlot: "Цаг",
    notSelected: "Сонгоогүй",
    selectPrompt: "Үйлчилгээ, өдөр, цагаа сонгоно уу.",
    sendingLabel: "Илгээж байна…",
    bookingNumberLabel: "Захиалгын дугаар:",
    legendOpen: "Сул",
    legendFew: "Цөөн зай",
    legendFull: "Дүүрсэн / боломжгүй",
    calendarLoading: "Сул өдрүүдийг ачаалж байна…",
    calendarError: "Хуанли ачаалж чадсангүй.",
    retryLabel: "Дахин оролдох",
    pickDateFirst: "Эхлээд өдрөө сонгоно уу.",
    errorValidation: "Мэдээллээ шалгаад дахин илгээнэ үү.",
    errorSlotFull: "Энэ цаг дөнгөж дүүрлээ. Өөр цаг сонгоно уу.",
    errorDayClosed: "Энэ өдөр захиалга авах боломжгүй боллоо. Өөр өдөр сонгоно уу.",
    errorRateLimited: "Хэт олон хүсэлт илгээлээ, түр хүлээгээд дахин оролдоно уу.",
    errorServer: "Захиалга илгээхэд алдаа гарлаа. Дахин оролдох эсвэл {phone} утсаар холбогдоно уу.",
    errorNetwork: "Сүлжээний алдаа гарлаа. Интернэтээ шалгаад дахин оролдох эсвэл {phone} утсаар холбогдоно уу.",
    khorooLabel: "Хороо",
    khorooPlaceholder: "Хороогоо сонгоно уу",
    khorooOption: "{n}-р хороо",
    khorooOptionZone: "{n}-р хороо · {zone}",
    treeCountLabel: "Модны тоо (ширхэг)",
    quantityRequired: "Үнэ бодохын тулд талбайн хэмжээгээ оруулна уу",
    errorPaymentUnavailable: "Онлайн төлбөр түр ажиллахгүй байна. Та {phone} утсаар холбогдож захиалаарай.",
    noPriceText: "Үнийг утсаар тохирно",
    loadsText: "{n} ачилт",
    errorNoPrice: "Энэ үйлчилгээг одоогоор онлайнаар төлж захиалах боломжгүй. Та {phone} утсаар холбогдож захиалаарай.",
  },
  zones: {
    list: [
      { id: 1, name: "Хойд зуслан" },
      { id: 2, name: "Долоо, 32" },
      { id: 3, name: "Баянхошуу, Зүүн ба Баруун салаа" },
      { id: 4, name: "Дэнжийн мянга, Зурагт, Хайлааст, Чингэлтэй" },
      { id: 5, name: "Шархад, Улиастай, Гачуурт, Ботаник" },
      { id: 6, name: "Товчоо, Хонхор, Налайх" },
      { id: 7, name: "1-р хороолол, Хана, Толгойт, Их наран, 5 шар" },
      { id: 8, name: "Тахилт, Найрамдал, 22-ын товчоо" },
      { id: 9, name: "Яармаг, Нисэх, Өлзийт, Био, ТЭЦ 3/4" },
      { id: 10, name: "Кувейт, 100 мод" },
      { id: 11, name: "Сансар, Дарь-Эх" },
      { id: 12, name: "Хотын төв" },
      { id: 13, name: "Байгууллага" },
      { id: 14, name: "Эрдэнэт, Булган" },
      { id: 15, name: "Хөвсгөл" },
    ],
    districts: [
      { region: "Сүхбаатар дүүрэг", khorooCount: 20 },
      { region: "Баянзүрх дүүрэг", khorooCount: 43 },
      { region: "Хан-Уул дүүрэг", khorooCount: 25 },
      { region: "Сонгинохайрхан дүүрэг", khorooCount: 43 },
      { region: "Чингэлтэй дүүрэг", khorooCount: 24 },
      { region: "Баянгол дүүрэг", khorooCount: 32 },
      { region: "Налайх дүүрэг", khorooCount: 8 },
    ],
    map: [
      { zone: 1, region: "Сүхбаатар дүүрэг", khoroos: "15, 16, 17, 18, 19, 20" },
      { zone: 1, region: "Чингэлтэй дүүрэг", khoroos: "19, 24" },
      { zone: 2, region: "Сүхбаатар дүүрэг", khoroos: "12, 13, 14" },
      { zone: 4, region: "Баянгол дүүрэг", khoroos: "5, 6, 8, 9, 10, 11, 12, 15, 21, 22, 23, 30, 32" },
      { zone: 4, region: "Чингэлтэй дүүрэг", khoroos: "7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23" },
      { zone: 5, region: "Баянзүрх дүүрэг", khoroos: "8, 9, 10, 12, 13, 14, 17, 19, 20, 22, 23, 24, 28, 30, 31, 32, 33, 34, 35, 36, 37" },
      { zone: 6, region: "Баянзүрх дүүрэг", khoroos: "11" },
      { zone: 6, region: "Налайх дүүрэг", khoroos: "1, 3, 4, 5, 6, 7, 8" },
      { zone: 7, region: "Сонгинохайрхан дүүрэг", khoroos: "1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 15, 16, 17, 18, 19, 20, 23, 24, 25, 26, 31, 35, 36, 37, 38, 39, 40, 41, 42, 43" },
      { zone: 8, region: "Сонгинохайрхан дүүрэг", khoroos: "22, 33, 34" },
      { zone: 9, region: "Хан-Уул дүүрэг", khoroos: "3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 21, 23, 24, 25" },
      { zone: 9, region: "Баянгол дүүрэг", khoroos: "20, 29" },
      { zone: 11, region: "Баянзүрх дүүрэг", khoroos: "2, 21, 27, 29" },
      { zone: 12, region: "Баянгол дүүрэг", khoroos: "1, 3, 4, 24" },
      { zone: 12, region: "Баянзүрх дүүрэг", khoroos: "1, 3, 4, 6, 7, 18, 25, 43" },
      { zone: 12, region: "Сүхбаатар дүүрэг", khoroos: "1, 2, 3, 5, 6, 8, 9, 11" },
      { zone: 12, region: "Хан-Уул дүүрэг", khoroos: "2, 19" },
      { zone: 12, region: "Чингэлтэй дүүрэг", khoroos: "3, 6" },
      { zone: 14, region: "Орхон аймаг", khoroos: "" },
      { zone: 14, region: "Булган аймаг", khoroos: "" },
      { zone: 15, region: "Хөвсгөл аймаг", khoroos: "" },
    ],
  },
  payment: {
    title: "Төлбөр",
    intro: "Захиалгын төлбөрийг 100% урьдчилан төлнө. Зээлийн аппаар төлж болно.",
    providerLabel: "Төлбөрийн хэлбэр",
    providers: [
      { id: "moni", name: "Moni", description: "" },
      { id: "pocketzero", name: "PocketZero", description: "" },
    ],
    amountLabel: "Төлөх дүн",
    payButtonLabel: "Төлбөр төлөх",
    qrHint: "QR кодыг аппаараа уншуулж, эсвэл доорх товчоор аппаа нээж төлнө үү.",
    openAppLabel: "Аппаар төлөх",
    waitingText: "Төлбөр хүлээж байна. Төлсний дараа энэ хуудас автоматаар шинэчлэгдэнэ.",
    holdText: "Таны сонгосон цагийг {minutes} минут хадгална.",
    paidTitle: "Төлбөр амжилттай",
    paidText: "Захиалга баталгаажлаа. Манай ажилтан тантай холбогдоно.",
    failedText: "Төлбөр амжилтгүй боллоо. Дахин оролдоно уу.",
    expiredText: "Төлбөрийн хугацаа дууслаа. Цагаа дахин сонгоно уу.",
    retryLabel: "Дахин оролдох",
    unavailableText: "Онлайн төлбөр түр ажиллахгүй байна. Та {phone} утсаар холбогдож захиалаарай.",
  },
  about: {
    eyebrow: "Бидний тухай",
    title: "2018 оноос шарилж устгалын мэргэжлийн үйлчилгээ",
    intro:
      "Улаанбаатар хотын хэмжээнд 1700 орчим айл өрх, албан байгууллагад үйлчилгээгээ хүргэж хамтран ажилласан. 2024 оноос Улаанбаатар, Дархан, Орхон, Булган, Хөвсгөл, Завхан, Сүхбаатар аймагт салбар, төлөөлөгчтэйгээр үйл ажиллагаа явуулж байна.",
    timeline: [
      {
        year: "2018",
        text: "5 сарын 15-нд шарилж устгалын бодис цацах, зүлэг тарих, өвс шарилж хадах үйлчилгээг үүсгэн байгуулж, «Шарилж устгалын мэргэжлийн үйлчилгээ»-г нэвтрүүлэв. 2021 он хүртэл хувь хүнээр ажилласан.",
      },
      { year: "2022–2023", text: "«Абая Сервис» ХХК-иар үйл ажиллагаа явуулав." },
      { year: "2024", text: "1 сарын 12-ноос «Абая Гарден» ХХК болж, орон нутагт салбар, төлөөлөгчтэй болов." },
    ],
    projectTitle: "«Шарилжгүй гудамж» төсөл",
    projectText:
      "Улаанбаатар хотын Баянзүрх дүүргийн 28-р хороо, Эрдэнэт хот, Булган аймгийн Булган сум, Дархан хотын 15-р багт хэрэгжүүлж байна.",
  },
  privacy: {
    metaTitle: "Нууцлалын бодлого",
    title: "Нууцлалын бодлого",
    updated: "Шинэчилсэн: 2026-12-13",
    intro:
      "Абая Гарден ХХК (цаашид «бид») нь манай вэб сайт болон Facebook Messenger-ээр дамжуулан хандсан хэрэглэгчийн хувийн мэдээллийг энэхүү бодлогын дагуу цуглуулж, ашиглаж, хамгаална.",
    sections: [
      {
        heading: "Бид ямар мэдээлэл цуглуулдаг вэ",
        text: "Messenger-ээр бичихэд: таны нэр, Facebook хэрэглэгчийн дугаар (PSID), бичсэн мессежийн агуулга. Захиалга өгвөл: утасны дугаар, хаяг (дүүрэг/аймаг, хороо), талбайн хэмжээ, захиалгын огноо, цаг. Вэб сайтаар захиалахад мөн ижил захиалгын мэдээллийг цуглуулна.",
      },
      {
        heading: "Мэдээллийг юунд ашигладаг вэ",
        text: "Таны асуултад хариулах, захиалга бүртгэх, баталгаажуулах, ажилтан илгээх, үйлчилгээ үзүүлэх зорилгоор л ашиглана.",
      },
      {
        heading: "Хадгалалт ба хуваалцах",
        text: "Мэдээллийг манай дотоод бүртгэлийн (ERP) системд хадгална. Бусад байгууллагатай хуваалцахгүй, гуравдагч этгээдэд худалдахгүй. Зөвхөн үйлчилгээ үзүүлэх ажилтнууд хандана.",
      },
      {
        heading: "Хадгалах хугацаа",
        text: "Мэдээллийг үйлчилгээ үзүүлэх, захиалгын түүх хөтлөхөд шаардлагатай хугацаанд хадгална. Та хүссэн үедээ устгуулах хүсэлт гаргаж болно («Өгөгдөл устгах заавар»-ыг үзнэ үү).",
      },
      {
        heading: "Холбоо барих",
        text: "Нууцлалтай холбоотой асуулт, хүсэлтээ {email} имэйл эсвэл {phone} утсаар илгээнэ үү.",
      },
    ],
    enTitle: "Privacy Policy",
    enUpdated: "Last updated: 2026-12-13",
    enIntro:
      "Abay Garden LLC (\"we\") collects, uses and protects the personal information of users who contact us through our website or Facebook Messenger in accordance with this policy.",
    enSections: [
      {
        heading: "Information we collect",
        text: "When you message us on Messenger: your name, Facebook user ID (PSID) and the content of your messages. When you place an order: your phone number, address (district/province, khoroo), area size, and the date and time of the order. Orders placed on the website collect the same order information.",
      },
      {
        heading: "How we use it",
        text: "Only to answer your questions, register and confirm orders, dispatch our staff and provide our services.",
      },
      {
        heading: "Storage and sharing",
        text: "Information is stored in our internal management (ERP) system. We do not share it with other organizations and do not sell it to third parties. Only staff who provide the service have access.",
      },
      {
        heading: "Retention",
        text: "We keep information for as long as needed to provide the service and keep order history. You can request deletion at any time (see «Data Deletion Instructions»).",
      },
      {
        heading: "Contact",
        text: "Send privacy questions or requests to {email} or call {phone}.",
      },
    ],
  },
  dataDeletion: {
    metaTitle: "Өгөгдөл устгах заавар",
    title: "Өгөгдөл устгах заавар",
    updated: "Шинэчилсэн: 2026-12-13",
    intro: "Та Абая Гарден ХХК-д өгсөн хувийн мэдээллээ (Messenger-ийн харилцаа, захиалгын мэдээлэл) устгуулах хүсэлтийг доорх аргуудын аль нэгээр гаргаж болно.",
    sections: [
      {
        heading: "Хүсэлт гаргах",
        text: "1. Манай Facebook хуудас руу Messenger-ээр «Мэдээллээ устгуулах» гэж бичнэ.\n2. Эсвэл {email} хаяг руу имэйл илгээнэ. Имэйлдээ Facebook дээрх нэр эсвэл захиалга өгсөн утасны дугаараа бичнэ үү.\n3. Эсвэл {phone} утсаар холбогдоно.",
      },
      {
        heading: "Шийдвэрлэх хугацаа",
        text: "Хүсэлтийг хүлээн авснаас хойш 30 хоногийн дотор таны мэдээллийг манай системээс устгаж, хариу мэдэгдэнэ.",
      },
      {
        heading: "Юу устах вэ",
        text: "Таны нэр, Facebook хэрэглэгчийн дугаар (PSID), мессежийн түүх, утас, хаяг зэрэг хувийн мэдээлэл устгагдана.",
      },
    ],
    enTitle: "Data Deletion Instructions",
    enUpdated: "Last updated: 2026-12-13",
    enIntro: "You can ask Abay Garden LLC to delete the personal information you have given us (Messenger conversations and order details) in any of the following ways.",
    enSections: [
      {
        heading: "How to request deletion",
        text: "1. Send «Delete my data» to our Facebook Page on Messenger.\n2. Or email {email} with your Facebook name or the phone number you used for orders.\n3. Or call {phone}.",
      },
      {
        heading: "Processing time",
        text: "We delete your information from our systems within 30 days of receiving your request and confirm when it is done.",
      },
      {
        heading: "What is deleted",
        text: "Your personal information, including your name, Facebook user ID (PSID), message history, phone number and address.",
      },
    ],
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

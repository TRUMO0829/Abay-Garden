"use client";
// Эзэмшигч: abay-garden-41. Захиалгын урсгал: үйлчилгээ → өдөр → цаг → мэдээлэл → илгээх.
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import type {
  AvailabilityResponse,
  CreateBookingResponse,
  DayAvailability,
  PaymentProviderId,
  PaymentProvidersResponse,
  PaymentSession,
  Service,
  ServiceId,
  TimeSlot,
} from "@/types";
import { bookingInputSchema, type BookingInput } from "@/lib/validation";
import { fillTemplate, type SiteContent } from "@/lib/cms/schema";
import { addDaysIso } from "@/lib/calculator";
import { quoteBooking, SERVICE_UNIT } from "@/lib/pricing";
import { khorooOptions } from "@/lib/zones";
import { formatDate } from "@/lib/format";
import { effectiveSeason, isInSeason } from "@/lib/season";
import { addMonths, compareMonths, initialMonth, monthRange, parseIso, toIso, type Season, type YearMonth } from "./calendar-utils";
import { ServicePicker } from "./ServicePicker";
import { Calendar } from "./Calendar";
import { SlotPicker } from "./SlotPicker";
import { ContactFields, type ContactField, type ContactValues } from "./ContactFields";
import { BookingSummary } from "./BookingSummary";
import { BookingCalculator } from "./BookingCalculator";
import { BookingSuccess } from "./BookingSuccess";
import { WeatherNotice } from "./WeatherNotice";
import { PaymentProviderPicker } from "./PaymentProviderPicker";
import { PaymentScreen } from "./PaymentScreen";

type FieldName = keyof BookingInput;
type FieldErrors = Partial<Record<FieldName, string>>;

/** Алдаа гарвал анхаарал шилжүүлэх дараалал ба элементийн id */
const FIELD_ORDER: [FieldName, string][] = [
  ["serviceId", "step-service"],
  ["date", "step-date"],
  ["slotId", "step-slot"],
  ["name", "f-name"],
  ["phone", "f-phone"],
  ["region", "f-region"],
  ["khoroo", "f-khoroo"],
  ["district", "f-district"],
  ["areaM2", "f-areaM2"],
  ["quantity", "f-quantity"],
  ["paymentProvider", "step-payment"],
  ["note", "f-note"],
];

/** Schema-ийн монгол бус (zod-ийн анхдагч) мессежийг монголоор орлуулна. */
const FALLBACK: Record<FieldName, string> = {
  serviceId: "Үйлчилгээ сонгоно уу",
  date: "Өдөр сонгоно уу",
  slotId: "Цаг сонгоно уу",
  name: "Нэрээ 2–80 тэмдэгтээр оруулна уу",
  phone: "8 оронтой утасны дугаар оруулна уу",
  region: "Дүүрэг, аймгаа сонгоно уу",
  district: "Хаягаа дэлгэрэнгүй оруулна уу",
  khoroo: "Хороогоо сонгоно уу",
  areaM2: "Талбайн хэмжээг м²-аар бүхэл эерэг тоогоор оруулна уу",
  quantity: "Модны тоог бүхэл эерэг тоогоор оруулна уу",
  sprays: "Цацалтын тоог сонгоно уу",
  includeTool: "Багажийн сонголтыг шалгана уу",
  paymentProvider: "Төлбөрийн хэлбэрээ сонгоно уу",
  note: "Тайлбар 1000 тэмдэгтээс хэтрэхгүй байна",
};

const MONGOLIAN = /[а-яөүё]/i;

function toFieldErrors(issues: Record<string, string[] | undefined>): FieldErrors {
  const out: FieldErrors = {};
  for (const [field] of FIELD_ORDER) {
    const msg = issues[field]?.[0];
    if (msg) out[field] = MONGOLIAN.test(msg) ? msg : FALLBACK[field];
  }
  return out;
}

const EMPTY_CONTACT: ContactValues = { name: "", phone: "", region: "", khoroo: "", district: "", areaM2: "", quantity: "", note: "" };
const MAX_MONTHS_AHEAD = 12;

type Load = "loading" | "ready" | "error";

interface Success {
  id: string;
  serviceId: ServiceId;
  serviceTitle: string;
  date: string;
  slotLabel: string;
  name: string;
}

export function BookingFlow({
  copy,
  phone,
  phoneDisplay,
  services,
  timeSlots,
  todayIso,
  startMonth,
  season,
  initialServiceId,
  initialDate,
  servicePrices,
  orgNotesTitle,
  orgNotes,
  form,
  calcCopy,
  payCopy,
  zones,
}: {
  /** CMS `booking` хэсэг (админаас засагдана) */
  copy: SiteContent["booking"];
  phone: string;
  phoneDisplay: string;
  services: Service[];
  timeSlots: TimeSlot[];
  todayIso: string;
  startMonth: YearMonth;
  season: Season;
  /** URL-ээс урьдчилан бөглөх (?service=&date=) — буруу бол page.tsx null дамжуулна */
  initialServiceId?: ServiceId | null;
  initialDate?: string | null;
  servicePrices: SiteContent["booking"]["servicePrices"];
  orgNotesTitle: string;
  orgNotes: { text: string }[];
  form: SiteContent["bookingForm"];
  /** CMS `calculator` — тооцоолуурын параметр + шошго (quoteBooking-д ч ашиглана) */
  calcCopy: SiteContent["calculator"];
  payCopy: SiteContent["payment"];
  zones: SiteContent["zones"];
}) {
  const todayMonth = useMemo(() => {
    const t = parseIso(todayIso);
    return { year: t.year, month: t.month };
  }, [todayIso]);

  const [serviceId, setServiceId] = useState<ServiceId | null>(
    initialServiceId && services.some((s) => s.id === initialServiceId) ? initialServiceId : (services[0]?.id ?? null),
  );
  // URL-ийн өдрийг анхны ачаалалтад нэг удаа сонгоно (нээлттэй бол).
  const pendingDateRef = useRef<string | null>(initialDate ?? null);
  const [month, setMonth] = useState<YearMonth>(startMonth);
  const [days, setDays] = useState<Map<string, DayAvailability>>(new Map());
  const [load, setLoad] = useState<Load>("loading");
  const [reloadKey, setReloadKey] = useState(0);
  // Сонгосон өдрийн хуулбар — өөр сар руу шилжсэн ч хураангуйд үлдэнэ.
  const [picked, setPicked] = useState<DayAvailability | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [contact, setContact] = useState<ContactValues>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);
  const [sprays, setSprays] = useState<1 | 2>(2);
  const [includeTool, setIncludeTool] = useState(false);
  const submittingRef = useRef(false);
  // Онлайн төлбөр: идэвхтэй нийлүүлэгчид (хоосон = хуучин, төлбөргүй урсгал).
  const [providers, setProviders] = useState<PaymentProviderId[]>([]);
  const [provider, setProvider] = useState<PaymentProviderId | null>(null);
  const [paying, setPaying] = useState<{ success: Success; session: PaymentSession; phone: string } | null>(null);
  const [paidOnline, setPaidOnline] = useState(false);
  // Үйлчилгээ солигдсоны дараа эхний ачаалалд сул өдөргүй бол хугацааны эхний сар руу үсэрнэ.
  const jumpRef = useRef(false);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/payments/providers", { signal: ctrl.signal, cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<PaymentProvidersResponse>) : null))
      .then((data) => {
        const list = data?.providers ?? [];
        setProviders(list);
        setProvider((p) => (p && list.includes(p) ? p : (list[0] ?? null)));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  // Сарын сул өдрүүдийг ачаална.
  useEffect(() => {
    const ctrl = new AbortController();
    const { from, to } = monthRange(month);
    setLoad("loading");
    const svc = serviceId ? `&service=${encodeURIComponent(serviceId)}` : "";
    fetch(`/api/availability?from=${from}&to=${to}${svc}`, { signal: ctrl.signal, cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<AvailabilityResponse>;
      })
      .then((data) => {
        const map = new Map(data.days.map((d) => [d.date, d]));
        setDays(map);
        setLoad("ready");
        const pending = pendingDateRef.current;
        if (jumpRef.current) {
          jumpRef.current = false;
          const hasOpen = data.days.some((d) => d.date >= todayIso && (d.status === "open" || d.status === "few"));
          if (!hasOpen && !pending) {
            const target = initialMonth(todayIso, effectiveSeason(services.find((s) => s.id === serviceId), season));
            if (compareMonths(target, month) !== 0) setMonth(target);
          }
        }
        if (pending) {
          pendingDateRef.current = null;
          const d = map.get(pending);
          if (d && d.date >= todayIso && (d.status === "open" || d.status === "few")) setPicked(d);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoad("error");
      });
    return () => ctrl.abort();
  }, [month, reloadKey, todayIso, serviceId, services, season]);

  // Шинэ өгөгдөл ирвэл сонгосон өдрийг түүгээр шинэчилнэ; дүүрсэн бол сонголт хүчингүй болно.
  const selectedDay = picked ? (days.get(picked.date) ?? picked) : null;
  const dayValid =
    !!selectedDay && selectedDay.date >= todayIso && (selectedDay.status === "open" || selectedDay.status === "few");
  const effectiveDay = dayValid ? selectedDay : null;
  const slot = effectiveDay?.slots.find((s) => s.id === slotId && s.remaining > 0) ?? null;
  const service = services.find((s) => s.id === serviceId) ?? null;
  const ready = !!(service && effectiveDay && slot);

  // Тоо хэмжээ: м² (areaM2) эсвэл мод (quantity). Дүн нь зөвхөн харуулах — сервер дахин бодно.
  const unit = serviceId ? SERVICE_UNIT[serviceId] : "m2";
  const qtyNum = Number(unit === "piece" ? contact.quantity : contact.areaM2);
  const quote = serviceId
    ? quoteBooking(
        { calculator: calcCopy, booking: copy },
        { serviceId, quantity: Number.isFinite(qtyNum) ? qtyNum : null, sprays, includeTool: serviceId === "self" && includeTool },
      )
    : null;
  /** Цаг агаарын анхааруулга харагдах үйлчилгээ (CMS booking.weatherNoticeServices) */
  const weatherOn = (id: string | null | undefined) => !!id && copy.weatherNoticeServices.some((w) => w.service === id);
  // Ачилтын тоо (haul): ceil(м² / нэгжийн хэмжээ) — зөвхөн харуулах, үнийг сервер дахин бодно
  const haulBlock = copy.priceRules.find((r) => r.service === "haul")?.blockSize ?? 1;
  const loadsText =
    serviceId === "haul" && quote?.ok && form.loadsText
      ? fillTemplate(form.loadsText, { n: String(Math.ceil(quote.quantity / Math.max(1, haulBlock))) })
      : null;
  const calcMode = serviceId === "spray" ? "crew" : serviceId === "self" ? "self" : null;
  const khorooNumbers = khorooOptions(zones, contact.region);
  const payOn = providers.length > 0;

  const clearError = useCallback((field: FieldName) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }, []);

  function changeMonth(delta: number) {
    setMonth((m) => {
      const next = addMonths(m, delta);
      if (compareMonths(next, todayMonth) < 0) return m;
      if (compareMonths(next, addMonths(todayMonth, MAX_MONTHS_AHEAD)) > 0) return m;
      return next;
    });
  }

  function focusFirstError(errs: FieldErrors) {
    const first = FIELD_ORDER.find(([f]) => errs[f]);
    if (!first) return;
    const el = document.getElementById(first[1]);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return; // давхар илгээхээс хамгаална
    setFormError(null);
    // Spam хамгаалалтын нууц талбар — хүн бөглөхгүй, утгыг нь server шалгана.
    const honeypot = new FormData(e.currentTarget).get("website");
    const website = typeof honeypot === "string" ? honeypot : "";

    const parsed = bookingInputSchema.safeParse({
      serviceId: serviceId ?? "",
      date: effectiveDay?.date ?? "",
      slotId: slot?.id ?? "",
      name: contact.name,
      phone: contact.phone,
      region: contact.region,
      khoroo: khorooNumbers && contact.khoroo ? Number(contact.khoroo) : null,
      district: contact.district,
      areaM2: unit === "m2" && contact.areaM2.trim() !== "" ? contact.areaM2.trim() : null,
      quantity: unit === "piece" && contact.quantity.trim() !== "" ? contact.quantity.trim() : null,
      sprays: serviceId === "spray" || serviceId === "self" ? sprays : null,
      includeTool: serviceId === "self" ? includeTool : undefined,
      paymentProvider: payOn ? provider : null,
      note: contact.note.trim() === "" ? null : contact.note,
    });
    // Схемээр шалгагдахгүй, нөхцөлт заавал талбарууд.
    const errs: FieldErrors = parsed.success ? {} : toFieldErrors(z.flattenError(parsed.error).fieldErrors);
    if (khorooNumbers && !contact.khoroo) errs.khoroo = FALLBACK.khoroo;
    if (unit === "m2" && !(Number(contact.areaM2) > 0)) errs.areaM2 = FALLBACK.areaM2;
    if (unit === "piece" && !(Number(contact.quantity) > 0)) errs.quantity = FALLBACK.quantity;
    if (payOn && !provider) errs.paymentProvider = FALLBACK.paymentProvider;
    if (!parsed.success || Object.values(errs).some(Boolean)) {
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    // Онлайн төлбөртэй үед үнэгүй (утсаар тохирох) үйлчилгээг илгээхгүй.
    if (payOn && quote && !quote.ok && quote.reason === "no_price") {
      setFormError(fillTemplate(form.errorNoPrice, { phone: phoneDisplay }));
      return;
    }
    setErrors({});

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website }),
      });
      const body = (await res.json().catch(() => null)) as CreateBookingResponse | null;

      if (res.status === 201 && body && "id" in body) {
        const done: Success = {
          id: body.id,
          serviceId: parsed.data.serviceId,
          serviceTitle: service?.title ?? "",
          date: parsed.data.date,
          slotLabel: slot?.label ?? "",
          name: parsed.data.name,
        };
        if (body.payment) setPaying({ success: done, session: body.payment, phone: parsed.data.phone });
        else setSuccess(done);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const code = body && "error" in body ? body.error : null;
      if (res.status === 400 && body && "issues" in body) {
        const errs = toFieldErrors(body.issues);
        setErrors(errs);
        setFormError(form.errorValidation);
        focusFirstError(errs);
      } else if (res.status === 409 && (code === "slot_full" || code === "day_closed")) {
        const msg = code === "slot_full" ? form.errorSlotFull : form.errorDayClosed;
        if (code === "slot_full") setSlotId(null);
        else {
          setPicked(null);
          setSlotId(null);
        }
        setErrors(code === "slot_full" ? { slotId: msg } : { date: msg });
        setFormError(msg);
        // Хуанлийг дахин ачаалж, шинэ үлдэгдлийг харуулна.
        const d = parseIso(parsed.data.date);
        setMonth({ year: d.year, month: d.month });
        setReloadKey((k) => k + 1);
        focusFirstError(code === "slot_full" ? { slotId: msg } : { date: msg });
      } else if (code === "no_price") {
        setFormError(fillTemplate(form.errorNoPrice, { phone: phoneDisplay }));
      } else if (code === "payment_unavailable") {
        setFormError(fillTemplate(form.errorPaymentUnavailable, { phone: phoneDisplay }));
      } else if (res.status === 429 || code === "rate_limited") {
        setFormError(form.errorRateLimited);
      } else {
        setFormError(fillTemplate(form.errorServer, { phone: phoneDisplay }));
      }
    } catch {
      setFormError(fillTemplate(form.errorNetwork, { phone: phoneDisplay }));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function reset() {
    setSuccess(null);
    setPaidOnline(false);
    setPaying(null);
    setPicked(null);
    setSlotId(null);
    setContact(EMPTY_CONTACT);
    setErrors({});
    setFormError(null);
    setReloadKey((k) => k + 1);
  }

  if (paying) {
    return (
      <PaymentScreen
        copy={payCopy}
        bookingId={paying.success.id}
        customerPhone={paying.phone}
        session={paying.session}
        onPaid={() => {
          setSuccess(paying.success);
          setPaidOnline(true);
          setPaying(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onRetry={() => {
          // Хугацаа дууссан/амжилтгүй: цагаа дахин сонгоно.
          setPaying(null);
          setSlotId(null);
          setPicked(null);
          setReloadKey((k) => k + 1);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  if (success) {
    // 2-р цацалтын санал: spray/self, санал болгох огноо улирлын дотор байвал.
    let secondSpray: { title: string; text: string; cta: string; href: string } | null = null;
    if (success.serviceId === "spray" || success.serviceId === "self") {
      const next = addDaysIso(success.date, copy.secondSprayGapDays);
      const end = effectiveSeason(services.find((s) => s.id === success.serviceId), season).end;
      const seasonEnd = toIso(parseIso(success.date).year, end.month, end.day);
      if (next <= seasonEnd) {
        secondSpray = {
          title: copy.secondSprayTitle,
          text: fillTemplate(copy.secondSprayText, { date: formatDate(next) }),
          cta: copy.secondSprayCta,
          href: `/zahialga?service=${success.serviceId}&date=${next}`,
        };
      }
    }
    return (
      <BookingSuccess
        title={paidOnline ? payCopy.paidTitle : copy.successTitle}
        text={paidOnline ? payCopy.paidText : copy.successText}
        newBookingLabel={copy.newBookingLabel}
        backLabel={copy.backLink}
        phone={phone}
        phoneDisplay={phoneDisplay}
        bookingId={success.id}
        serviceTitle={success.serviceTitle}
        date={success.date}
        slotLabel={success.slotLabel}
        name={success.name}
        secondSpray={secondSpray}
        weatherNotice={
          weatherOn(success.serviceId)
            ? { title: copy.weatherNoticeTitle, text: copy.weatherNoticeText }
            : null
        }
        onReset={reset}
        form={form}
      />
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
      {/* Honeypot: дэлгэцнээс гадуур (display:none биш), keyboard ба screen reader-т харагдахгүй. */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-[10000px] size-px overflow-hidden">
        <label htmlFor="f-website">Вэбсайт</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <ServicePicker
          title={copy.stepService}
          defaultSeason={season}
          servicePrices={servicePrices}
          services={services}
          value={serviceId}
          error={errors.serviceId}
          onChange={(id) => {
            setServiceId(id);
            clearError("serviceId");
            // Шинэ үйлчилгээний хугацаанаас гадуурх өдрийг чимээгүй цэвэрлэнэ.
            const range = effectiveSeason(services.find((s) => s.id === id), season);
            if (picked && !isInSeason(picked.date, range)) {
              setPicked(null);
              setSlotId(null);
            }
            jumpRef.current = true;
          }}
        />
        <Calendar
          title={copy.stepDate}
          month={month}
          canGoPrev={compareMonths(month, todayMonth) > 0}
          canGoNext={compareMonths(month, addMonths(todayMonth, MAX_MONTHS_AHEAD)) < 0}
          onMonthChange={changeMonth}
          days={days}
          load={load}
          onRetry={() => setReloadKey((k) => k + 1)}
          todayIso={todayIso}
          selectedDate={effectiveDay?.date ?? null}
          error={errors.date}
          form={form}
          onSelect={(day) => {
            setPicked(day);
            if (day.date !== effectiveDay?.date) setSlotId(null);
            clearError("date");
            setFormError(null);
          }}
        />
        {weatherOn(serviceId) ? (
          <WeatherNotice title={copy.weatherNoticeTitle} text={copy.weatherNoticeText} />
        ) : null}
        <SlotPicker
          title={copy.stepSlot}
          timeSlots={timeSlots}
          day={effectiveDay}
          value={slot?.id ?? null}
          error={errors.slotId}
          pickDateFirst={form.pickDateFirst}
          onChange={(id) => {
            setSlotId(id);
            clearError("slotId");
            setFormError(null);
          }}
        />
        <ContactFields
          title={copy.stepContact}
          values={contact}
          regionLabel={copy.regionLabel}
          regionPlaceholder={copy.regionPlaceholder}
          regions={copy.regions}
          form={form}
          errors={errors}
          unit={unit}
          khorooNumbers={khorooNumbers}
          zones={zones}
          onChange={(field: ContactField, value) => {
            // Дүүрэг солигдвол хороо цэвэрлэгдэнэ.
            setContact((c) => ({ ...c, [field]: value, ...(field === "region" ? { khoroo: "" } : {}) }));
            clearError(field);
            if (field === "region") clearError("khoroo");
          }}
        />
        {payOn ? (
          <PaymentProviderPicker
            copy={payCopy}
            available={providers}
            value={provider}
            error={errors.paymentProvider}
            onChange={(id) => {
              setProvider(id);
              clearError("paymentProvider");
            }}
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-6 lg:sticky lg:top-6">
      <BookingCalculator
        mode={calcMode}
        areaValue={contact.areaM2}
        defaultAreaM2={calcCopy.defaultAreaM2}
        onAreaChange={(v) => {
          setContact((c) => ({ ...c, areaM2: v }));
          clearError("areaM2");
        }}
        sprays={sprays}
        onSpraysChange={setSprays}
        includeTool={includeTool}
        onIncludeToolChange={setIncludeTool}
        note={calcCopy.note}
        copy={calcCopy}
      />
      <BookingSummary
        title={copy.summaryTitle}
        priceLabel={copy.priceLabel}
        priceNote={copy.priceNote}
        sprayNote={copy.sprayNote}
        loadsText={loadsText}
        servicePriceText={servicePrices.find((p) => p.service === serviceId)?.text ?? null}
        orgNotesTitle={orgNotesTitle}
        orgNotes={orgNotes}
        orgLinkLabel={copy.orgLinkLabel}
        quote={quote}
        payCopy={payCopy}
        discountLabel={calcCopy.discountLabel}
        submitLabel={payOn ? payCopy.payButtonLabel : copy.submitLabel}
        service={service}
        date={effectiveDay?.date ?? null}
        slotLabel={slot?.label ?? null}
        regionLabel={copy.regionLabel}
        region={contact.region || null}
        form={form}
        calcCopy={calcCopy}
        ready={ready}
        submitting={submitting}
        formError={formError}
      />
      </div>
    </form>
  );
}

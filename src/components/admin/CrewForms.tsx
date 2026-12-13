"use client";
import { useActionState } from "react";
import { assignCrew } from "@/app/admin/actions";

const fieldClass =
  "min-h-11 w-full rounded-field border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-brand-text focus:ring-2 focus:ring-brand/30";

/** Нэг захиалгын баг. */
export function CrewField({ id, crew }: { id: string; crew: string | null }) {
  const [state, action, pending] = useActionState(assignCrew, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="ids" value={id} />
      <label className="sr-only" htmlFor={`crew-${id}`}>
        Баг
      </label>
      <input id={`crew-${id}`} name="crew" defaultValue={crew ?? ""} placeholder="Баг (жишээ: Баг 1)" maxLength={60} className={`${fieldClass} sm:w-48`} />
      <button type="submit" disabled={pending} className="min-h-11 rounded-full border border-brand-text px-4 text-sm font-bold text-brand-text hover:bg-mint disabled:opacity-60">
        {pending ? "Хадгалж байна…" : "Хадгалах"}
      </button>
      {state && (
        <span role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-brand-text" : "text-danger"}`}>
          {state.ok ? "Хадгалагдлаа" : state.message}
        </span>
      )}
    </form>
  );
}

/** Сонгосон (checkbox form="bulk-crew") захиалгуудыг нэг багт оноох. */
export function CrewBulk() {
  const [state, action, pending] = useActionState(assignCrew, null);
  return (
    <form id="bulk-crew" action={action} className="flex flex-wrap items-center gap-2 rounded-tile border border-line bg-white p-4">
      <span className="text-sm font-semibold text-ink">Сонгосныг багт оноох:</span>
      <input name="crew" placeholder="Багийн нэр (хоосон = цэвэрлэх)" maxLength={60} aria-label="Багийн нэр" className={`${fieldClass} sm:w-60`} />
      <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-brand-text px-5 text-sm font-bold text-white hover:bg-forest disabled:opacity-60">
        {pending ? "Оноож байна…" : "Оноох"}
      </button>
      {state && (
        <span role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-brand-text" : "text-danger"}`}>
          {state.message}
        </span>
      )}
    </form>
  );
}

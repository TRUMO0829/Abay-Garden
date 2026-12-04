"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

const fieldClass =
  "mt-1.5 block min-h-12 w-full rounded-field border border-line bg-white px-4 text-[16px] text-ink outline-none focus:border-brand-text focus:ring-2 focus:ring-brand/30";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    if (error) {
      setPending(false);
      setError(
        error.message.toLowerCase().includes("invalid")
          ? "И-мэйл эсвэл нууц үг буруу байна."
          : "Нэвтэрч чадсангүй. Дахин оролдоно уу.",
      );
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
      <label className="block text-sm font-semibold text-ink">
        И-мэйл
        <input name="email" type="email" autoComplete="username" required className={fieldClass} />
      </label>
      <label className="block text-sm font-semibold text-ink">
        Нууц үг
        <input name="password" type="password" autoComplete="current-password" required className={fieldClass} />
      </label>
      {error && (
        <p role="alert" className="rounded-field bg-sun-soft px-4 py-3 text-sm font-semibold text-ink">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Нэвтэрч байна…" : "Нэвтрэх"}
      </Button>
    </form>
  );
}

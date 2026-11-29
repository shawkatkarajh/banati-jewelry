"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import type { AdminDict } from "@/lib/admin-i18n";

export default function LoginForm({ t, next }: { t: AdminDict["login"]; next: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const data = new FormData(e.currentTarget);
    try {
      const res = await signIn("credentials", {
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
        redirect: false,
      });
      if (res?.error) {
        setError(res.code === "rate_limited" ? t.limited : t.wrong);
        setPending(false);
        return;
      }
      window.location.assign(next);
    } catch {
      setError(t.error);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-7 space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{t.email}</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          inputMode="email"
          dir="ltr"
          className="h-12 w-full rounded-2xl border border-gold/30 bg-cream px-4 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{t.password}</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          dir="ltr"
          className="h-12 w-full rounded-2xl border border-gold/30 bg-cream px-4 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
        />
      </label>
      {error && (
        <p role="alert" className="rounded-xl bg-rose-light px-3 py-2 text-sm text-rose-dark">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-dark h-12 w-full disabled:opacity-60">
        {pending ? "…" : t.submit}
      </button>
    </form>
  );
}

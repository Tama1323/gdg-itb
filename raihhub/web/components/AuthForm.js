"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "@/app/actions/auth";
import SubmitButton from "./SubmitButton";

export default function AuthForm({ mode, next = "" }) {
  const isRegister = mode === "register";
  const [state, action] = useActionState(isRegister ? register : login, {});

  return (
    <form action={action} className="grid gap-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {isRegister && (
        <label className="grid gap-1.5 text-sm font-medium">
          Nama lengkap
          <input name="full_name" autoComplete="name" required className="field" />
        </label>
      )}
      <label className="grid gap-1.5 text-sm font-medium">
        Email
        <input name="email" type="email" autoComplete="email" required className="field" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Kata sandi
        <input
          name="password"
          type="password"
          minLength={8}
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
          className="field"
        />
        {isRegister && <span className="text-xs font-normal text-muted">Minimal 8 karakter.</span>}
      </label>

      {!isRegister && (
        <Link
          href="/login/forgot-password"
          className="text-sm text-accent hover:underline"
        >
          Lupa password?
        </Link>
      )}

      <p role="status" aria-live="polite" className="min-h-5 text-sm">
        {state?.error && <span className="text-err">{state.error}</span>}
        {state?.notice && <span className="text-ok">{state.notice}</span>}
      </p>

      <SubmitButton pendingLabel={isRegister ? "Membuat akun…" : "Masuk…"}>
        {isRegister ? "Buat akun" : "Masuk"}
      </SubmitButton>

      <p className="text-sm text-muted">
        {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link
          href={isRegister ? "/login" : `/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-semibold text-accent hover:text-accent-hover"
        >
          {isRegister ? "Masuk" : "Daftar"}
        </Link>
      </p>
    </form>
  );
}

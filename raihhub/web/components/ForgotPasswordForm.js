"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPassword } from "@/app/actions/auth";
import SubmitButton from "./SubmitButton";

export default function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, {});

  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1.5 text-sm font-medium">
        <span>
          Email <span className="text-red-500">*</span>
        </span>

        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field"
        />
      </label>

      <p role="status" aria-live="polite" className="min-h-5 text-sm">
        {state?.error && (
          <span className="text-err">{state.error}</span>
        )}

        {state?.notice && (
          <span className="text-ok">{state.notice}</span>
        )}
      </p>

      <SubmitButton pendingLabel="Mengirim…">
        Kirim link reset
      </SubmitButton>

      <Link
        href="/login"
        className="text-center text-sm text-accent hover:underline"
      >
        Kembali ke halaman masuk
      </Link>
    </form>
  );
}
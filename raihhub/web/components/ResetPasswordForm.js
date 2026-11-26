"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPassword } from "@/app/actions/auth";
import SubmitButton from "./SubmitButton";

export default function ResetPasswordForm( {tokenHash} ) {
  const [state, action] = useActionState(resetPassword, {});

  return (
    <form action={action} className="grid gap-4">
        <input type="hidden" name="token_hash" value={tokenHash} />
      <label className="grid gap-1.5 text-sm font-medium">
        <span>
          Kata sandi baru <span className="text-red-500">*</span>
        </span>

        <input
          name="password"
          type="password"
          minLength={8}
          autoComplete="new-password"
          required
          className="field"
        />

        <span className="text-xs font-normal text-muted">
          Minimal 8 karakter.
        </span>
      </label>

      <label className="grid gap-1.5 text-sm font-medium">
        <span>
          Konfirmasi kata sandi <span className="text-red-500">*</span>
        </span>

        <input
          name="confirm_password"
          type="password"
          minLength={8}
          autoComplete="new-password"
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

      <SubmitButton pendingLabel="Menyimpan…">
        Ubah kata sandi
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
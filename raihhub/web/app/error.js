"use client";

import { useTransition } from "react";
import Spinner from "@/components/Spinner";

export default function ErrorPage({ reset }) {
  const [pending, startTransition] = useTransition();
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="mb-2 text-2xl font-semibold">Terjadi kesalahan</h1>
      <p className="mb-6 text-muted">
        Data belum bisa dimuat. Lihat pesan error merah di terminal tempat <code>npm run dev</code> berjalan, lalu
        coba lagi.
      </p>
      <button
        type="button"
        onClick={() => startTransition(reset)}
        disabled={pending}
        aria-busy={pending}
        className="inline-flex h-10 items-center gap-2 rounded-inner bg-accent px-5 text-sm font-semibold text-page hover:bg-accent-hover disabled:opacity-60"
      >
        {pending && <Spinner />}
        {pending ? "Memuat ulang…" : "Coba lagi"}
      </button>
    </main>
  );
}

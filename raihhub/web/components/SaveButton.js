"use client";

import { useFormStatus } from "react-dom";
import { toggleSave } from "@/app/actions/bookmarks";
import { BookmarkIcon } from "./Icons";
import Spinner from "./Spinner";

function Inner({ saved, compact }) {
  const { pending } = useFormStatus();
  const label = pending ? (saved ? "Menghapus…" : "Menyimpan…") : saved ? "Tersimpan" : "Simpan";
  return (
    <button
      type="submit"
      disabled={pending}
      aria-pressed={saved}
      aria-busy={pending}
      aria-label={compact ? (pending ? label : saved ? "Hapus dari tersimpan" : "Simpan peluang") : undefined}
      className={`inline-flex h-9 items-center gap-1.5 rounded-inner border px-3 text-sm font-medium transition-colors disabled:opacity-60 ${
        saved
          ? "border-accent bg-accent-soft text-accent hover:bg-accent hover:text-page"
          : "border-line-strong text-ink hover:border-accent hover:text-accent"
      }`}
    >
      {pending ? <Spinner /> : <BookmarkIcon filled={saved} width={16} height={16} />}
      {!compact && label}
    </button>
  );
}

export default function SaveButton({ opportunityId, saved, compact = false }) {
  return (
    <form action={toggleSave}>
      <input type="hidden" name="opportunityId" value={opportunityId} />
      <input type="hidden" name="saved" value={saved ? "1" : "0"} />
      <Inner saved={saved} compact={compact} />
    </form>
  );
}

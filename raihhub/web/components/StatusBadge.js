import { STATUS_LABELS } from "@/lib/constants.mjs";

const TONE = {
  active: "border-ok/40 text-ok",
  closing_soon: "border-warn/50 text-warn",
  expired: "border-err/40 text-err",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-semibold ${TONE[status] || TONE.active}`}
    >
      {STATUS_LABELS[status] || STATUS_LABELS.active}
    </span>
  );
}

const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function formatDate(value) {
  if (!value) return null;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? null : dateFormat.format(date);
}

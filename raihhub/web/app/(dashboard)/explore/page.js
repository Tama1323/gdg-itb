import Link from "next/link";
import ExploreFilterForm from "@/components/ExploreFilterForm";
import LinkPending from "@/components/LinkPending";
import OpportunityCard from "@/components/OpportunityCard";
import OpportunityDetail from "@/components/OpportunityDetail";
import { ArrowLeftIcon, SearchIcon } from "@/components/Icons";
import { getDashboardFeed } from "@/lib/data";
import {
  CATEGORY_LABELS,
  COMPENSATION_LABELS,
  DOMAIN_LABELS,
  WORK_SYSTEM_LABELS,
} from "@/lib/constants.mjs";
import {
  paginate,
  parseExploreState,
  sortOpportunities,
  toExploreQuery,
} from "@/lib/domain/explore.mjs";

export const metadata = { title: "Explore" };

const SORT_LABELS = { relevance: "Relevansi", deadline: "Tenggat terdekat", newest: "Terbaru" };
const DEADLINE_LABELS = { "7": "≤ 7 hari", "30": "≤ 30 hari", "90": "≤ 90 hari" };

function Select({ name, label, value, options, anyLabel = "Semua" }) {
  return (
    <label className="grid gap-1 text-xs font-medium text-muted">
      {label}
      <select name={name} defaultValue={value} className="field h-9 py-1 text-sm">
        {anyLabel !== null && <option value="">{anyLabel}</option>}
        {Object.entries(options).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

export default async function ExplorePage({ searchParams }) {
  const params = await searchParams;
  const state = parseExploreState(params);
  const selectedId = typeof params.opportunityId === "string" ? params.opportunityId : null;
  const query = toExploreQuery(state);
  const { items, today, selected: detail } = await getDashboardFeed(`/explore${query}`, { state, selectedId });

  const { items: visible, total, hasMore } = paginate(sortOpportunities(items, state.sort), state.page);
  const selected = detail?.status === "active" && detail.deadlineStatus !== "expired" ? detail : null;
  const showScore = state.mode === "for-you";
  const hrefFor = (o) => `/explore${query}${query ? "&" : "?"}opportunityId=${o.id}`;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Explore</h1>
          <p className="text-sm text-muted">
            {state.mode === "for-you"
              ? "Diurutkan dari yang paling relevan dengan profil kamu."
              : "Semua peluang aktif, tanpa dibatasi skor relevansi."}
          </p>
        </div>
        <nav aria-label="Mode Explore" className="inline-flex rounded-outer border border-line p-1 text-sm">
          {[
            ["for-you", "Untuk Kamu"],
            ["all", "Semua Peluang"],
          ].map(([mode, label]) => (
            <Link
              key={mode}
              href={`/explore${toExploreQuery(state, { mode, page: 1 })}`}
              aria-current={state.mode === mode ? "page" : undefined}
              className={`rounded-inner px-3 py-1.5 ${
                state.mode === mode ? "bg-accent font-semibold text-page" : "text-muted hover:text-ink"
              }`}
            >
              {label}
              <LinkPending />
            </Link>
          ))}
        </nav>
      </div>

      <ExploreFilterForm
        key={toExploreQuery(state, { page: 1 })}
        controls={
          <>
            <Link href={`/explore${toExploreQuery(parseExploreState({ mode: state.mode }))}`} className="text-sm text-muted hover:text-ink">
              Reset filter
              <LinkPending />
            </Link>
            <span className="ml-auto text-sm text-muted">
              <span className="tabular">{total}</span> peluang
            </span>
          </>
        }
      >
        {state.mode === "all" && <input type="hidden" name="mode" value="all" />}
        <label className="relative block">
          <span className="sr-only">Cari peluang</span>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            name="q"
            defaultValue={state.q}
            placeholder="Cari nama peluang, penyelenggara, bidang, atau keahlian"
            className="field pl-10"
          />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <Select name="category" label="Kategori" value={state.category} options={CATEGORY_LABELS} />
          <Select
            name="domain"
            label="Bidang"
            value={state.domain}
            options={Object.fromEntries(Object.entries(DOMAIN_LABELS).filter(([k]) => k !== "umum"))}
          />
          <label className="grid gap-1 text-xs font-medium text-muted">
            Semester
            <input name="semester" type="number" min={1} max={14} defaultValue={state.semester ?? ""} className="field h-9 py-1 text-sm" />
          </label>
          <label className="grid gap-1 text-xs font-medium text-muted">
            Lokasi
            <input name="location" defaultValue={state.location} className="field h-9 py-1 text-sm" />
          </label>
          <Select name="workSystem" label="Pelaksanaan" value={state.workSystem} options={WORK_SYSTEM_LABELS} />
          <Select name="compensation" label="Kompensasi" value={state.compensation} options={COMPENSATION_LABELS} />
          <Select name="deadline" label="Tenggat" value={state.deadline} options={DEADLINE_LABELS} />
          <Select name="sort" label="Urutkan" value={state.sort} options={SORT_LABELS} anyLabel={null} />
        </div>
      </ExploreFilterForm>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <section aria-label="Daftar peluang" className={selected ? "hidden lg:block" : ""}>
          {visible.length === 0 ? (
            <div className="py-10 text-sm text-muted">
              <p className="mb-2">Tidak ada peluang yang cocok dengan filter ini.</p>
              <Link href={`/explore${toExploreQuery(parseExploreState({ mode: "all" }))}`} className="font-semibold text-accent">
                Lihat semua peluang
              </Link>
            </div>
          ) : (
            <>
              {visible.map((o) => (
                <OpportunityCard
                  key={o.id}
                  opp={o}
                  today={today}
                  href={hrefFor(o)}
                  showScore={showScore}
                  active={o.id === selected?.id}
                />
              ))}
              {hasMore && (
                <Link
                  href={`/explore${toExploreQuery(state, { page: state.page + 1 })}`}
                  scroll={false}
                  className="mt-4 flex h-10 items-center justify-center rounded-inner border border-line-strong text-sm font-medium hover:border-accent hover:text-accent"
                >
                  Muat lebih banyak
                  <LinkPending />
                </Link>
              )}
            </>
          )}
        </section>

        <aside aria-label="Detail peluang" className={selected ? "" : "hidden lg:block"}>
          <div className="lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:border-l lg:border-line lg:pl-8">
            {selected ? (
              <>
                <Link
                  href={`/explore${toExploreQuery(state)}`}
                  className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink lg:hidden"
                >
                  <ArrowLeftIcon width={16} height={16} /> Kembali ke daftar
                </Link>
                <OpportunityDetail opp={selected} today={today} />
                <Link href={`/opportunities/${selected.id}`} className="mt-4 inline-block text-sm text-accent hover:text-accent-hover">
                  Buka di halaman sendiri
                </Link>
              </>
            ) : (
              <p className="py-10 text-sm text-muted">Pilih peluang di daftar untuk melihat detail dan persyaratannya.</p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

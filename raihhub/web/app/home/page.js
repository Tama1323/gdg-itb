import Link from "next/link";
import AppShell from "@/components/AppShell";
import OpportunityCard from "@/components/OpportunityCard";
import { getScoredOpportunities, requireProfile } from "@/lib/data";
import { sortOpportunities } from "@/lib/domain/explore.mjs";

export const metadata = { title: "Home" };

function Block({ title, action, children, empty }) {
  return (
    <section className="mb-10">
      <div className="mb-2 flex items-baseline justify-between gap-4 border-b border-line pb-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children || <p className="py-6 text-sm text-muted">{empty}</p>}
    </section>
  );
}

const cardHref = (o) => `/opportunities/${o.id}`;

export default async function HomePage({ searchParams }) {
  const { welcome, notice } = await searchParams;
  const { session, profile } = await requireProfile("/home");
  const { items, today } = await getScoredOpportunities(session.accessToken, profile);

  const forYou = sortOpportunities(items, "relevance").slice(0, 6);
  const closingSoon = sortOpportunities(
    items.filter((o) => o.deadlineStatus === "closing_soon"),
    "deadline",
  ).slice(0, 5);
  const newest = sortOpportunities(items, "newest").slice(0, 5);
  const scored = items.some((o) => o.match.scorePercent != null);
  const list = (rows, showScore) =>
    rows.length ? (
      <div>
        {rows.map((o) => (
          <OpportunityCard key={o.id} opp={o} today={today} href={cardHref(o)} showScore={showScore} />
        ))}
      </div>
    ) : null;

  return (
    <AppShell active="home">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Halo, {(profile.full_name || "Mahasiswa").trim().split(/\s+/)[0]}</h1>
        <p className="text-muted">
          {profile.major} · semester {profile.semester} · {items.length} peluang aktif
        </p>
        {welcome && <p className="mt-3 text-sm text-ok">Profil tersimpan. Ini rekomendasi pertamamu.</p>}
        {notice && <p className="mt-1 text-sm text-warn">{notice}</p>}
        {!scored && items.length > 0 && (
          <p className="mt-3 text-sm text-warn">
            Skor belum bisa dihitung. <Link href="/profile/edit" className="underline">Lengkapi minat atau keahlian</Link>.
          </p>
        )}
      </div>

      <div className="grid gap-x-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Block
          title="Untuk Kamu"
          action={
            <Link href="/explore" className="text-sm font-semibold text-accent hover:text-accent-hover">
              Lihat semua
            </Link>
          }
          empty="Belum ada peluang aktif. Scraper akan menambah data secara berkala."
        >
          {list(forYou, true)}
        </Block>

        <div>
          <Block
            title="Tenggat mendekat"
            action={
              <Link href="/explore?mode=all&deadline=7&sort=deadline" className="text-sm text-accent hover:text-accent-hover">
                Semua
              </Link>
            }
            empty="Tidak ada peluang yang tutup dalam 7 hari."
          >
            {list(closingSoon, false)}
          </Block>
          <Block title="Peluang baru" empty="Belum ada peluang baru.">
            {list(newest, false)}
          </Block>
        </div>
      </div>
    </AppShell>
  );
}

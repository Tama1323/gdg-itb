import Link from "next/link";
import AppShell from "@/components/AppShell";
import OpportunityCard from "@/components/OpportunityCard";
import { getSavedOpportunities, requireProfile } from "@/lib/data";
import { todayInJakarta } from "@/lib/domain/deadline.mjs";

export const metadata = { title: "Tersimpan" };

export default async function SavedPage() {
  const { session, profile } = await requireProfile("/saved");
  const items = await getSavedOpportunities(session.accessToken, profile);
  const today = todayInJakarta();

  return (
    <AppShell active="saved">
      <h1 className="mb-1 text-2xl font-semibold">Peluang tersimpan</h1>
      <p className="mb-4 text-sm text-muted">
        Peluang yang tenggatnya sudah lewat tetap ada di sini dengan label Expired.
      </p>
      {items.length === 0 ? (
        <div className="border-y border-line py-10 text-sm text-muted">
          <p className="mb-2">Belum ada peluang yang disimpan.</p>
          <Link href="/explore" className="font-semibold text-accent hover:text-accent-hover">
            Cari peluang di Explore
          </Link>
        </div>
      ) : (
        <div className="max-w-3xl border-t border-line">
          {items.map((o) => (
            <OpportunityCard key={o.id} opp={o} today={today} href={`/opportunities/${o.id}`} />
          ))}
        </div>
      )}
    </AppShell>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import OpportunityDetail from "@/components/OpportunityDetail";
import { ArrowLeftIcon } from "@/components/Icons";
import { getScoredOpportunity, logView, requireProfile } from "@/lib/data";
import { todayInJakarta } from "@/lib/domain/deadline.mjs";

export const metadata = { title: "Detail peluang" };

export default async function OpportunityPage({ params }) {
  const { id } = await params;
  const { session, profile } = await requireProfile(`/opportunities/${id}`);
  const opp = await getScoredOpportunity(session.accessToken, profile, id);
  if (!opp) notFound();
  await logView(session.accessToken, session.user.id, opp.id);

  return (
    <AppShell active="explore">
      <div className="max-w-3xl">
        <Link href="/explore" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
          <ArrowLeftIcon width={16} height={16} /> Explore
        </Link>
        <OpportunityDetail opp={opp} today={todayInJakarta()} />
      </div>
    </AppShell>
  );
}

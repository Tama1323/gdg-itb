import Link from "next/link";
import ProfileForm from "@/components/ProfileForm";
import { getProfile } from "@/lib/data";
import { requireSession } from "@/lib/session";
import { logout } from "@/app/actions/auth";

export const metadata = { title: "Personalisasi profil" };

export default async function OnboardingPage() {
  const session = await requireSession("/onboarding");
  const profile = await getProfile(session.accessToken, session.user.id);
  const initial = profile || { full_name: session.user.user_metadata?.full_name || "" };

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 py-8">
      <Link href="/" className="mb-8 block text-lg font-bold tracking-tight">
        Raih<span className="text-accent">Hub</span>
      </Link>
      <ProfileForm initial={initial} mode="onboarding" hasCv={Boolean(profile?.cv_path)} />
      <form action={logout} className="ml-auto">
        <button type="submit" className="rounded-inner px-3 py-1.5 text-sm text-muted hover:bg-surface hover:text-ink">
          Keluar
        </button>
      </form>
    </div>
  );


}

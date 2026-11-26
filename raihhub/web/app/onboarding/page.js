import Link from "next/link";
import ProfileForm from "@/components/ProfileForm";
import ThemeToggle from "@/components/ThemeToggle";
import { getProfile } from "@/lib/data";
import { requireSession } from "@/lib/session";

export const metadata = { title: "Personalisasi profil" };

export default async function OnboardingPage() {
  const session = await requireSession("/onboarding");
  const profile = await getProfile(session.accessToken, session.user.id);
  const initial = profile || { full_name: session.user.user_metadata?.full_name || "" };

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between gap-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Raih<span className="text-accent">Hub</span>
        </Link>
        <div className="flex items-center gap-2">
          {profile?.onboarded_at && (
            <Link href="/home" className="rounded-inner px-3 py-1.5 text-sm text-muted hover:bg-surface hover:text-ink">
              Dashboard
            </Link>
          )}
          <ThemeToggle />
        </div>
      </header>
      <ProfileForm initial={initial} mode="onboarding" hasCv={Boolean(profile?.cv_path)} />
    </div>
  );
}

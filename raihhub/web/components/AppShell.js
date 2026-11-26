import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { BookmarkIcon, CompassIcon, HomeIcon, UserIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { key: "home", href: "/home", label: "Home", Icon: HomeIcon },
  { key: "explore", href: "/explore", label: "Explore", Icon: CompassIcon },
  { key: "saved", href: "/saved", label: "Saved", Icon: BookmarkIcon },
  { key: "profile", href: "/profile", label: "Profile", Icon: UserIcon },
];

export default function AppShell({ active, children }) {
  return (
    <div className="min-h-dvh pb-16 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-line bg-page">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5 sm:px-8">
          <Link href="/home" className="text-lg font-bold tracking-tight text-ink">
            Raih<span className="text-accent">Hub</span>
          </Link>
          <nav aria-label="Navigasi utama" className="hidden h-full gap-5 md:flex">
            {NAV.map(({ key, href, label, Icon }) => (
              <Link
                key={key}
                href={href}
                aria-current={active === key ? "page" : undefined}
                className={`relative flex items-center gap-2 text-sm transition-colors ${
                  active === key ? "font-semibold text-accent after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-accent" : "text-muted hover:text-ink"
                }`}
              >
                <Icon width={16} height={16} />
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <form action={logout}>
              <button type="submit" className="rounded-inner px-3 py-1.5 text-sm text-muted hover:bg-surface hover:text-ink">
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">{children}</main>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-4 border-t border-line bg-page md:hidden"
      >
        {NAV.map(({ key, href, label, Icon }) => (
          <Link
            key={key}
            href={href}
            aria-current={active === key ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs ${
              active === key ? "font-semibold text-accent" : "text-muted"
            }`}
          >
            <Icon filled={key === "saved" && active === key} />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

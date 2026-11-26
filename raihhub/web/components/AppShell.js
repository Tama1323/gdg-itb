import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { BookmarkIcon, CompassIcon, HomeIcon, UserIcon } from "./Icons";

const NAV = [
  { key: "home", href: "/home", label: "Home", Icon: HomeIcon },
  { key: "explore", href: "/explore", label: "Explore", Icon: CompassIcon },
  { key: "saved", href: "/saved", label: "Saved", Icon: BookmarkIcon },
  { key: "profile", href: "/profile", label: "Profile", Icon: UserIcon },
];

export default function AppShell({ active, children }) {
  return (
    <div className="min-h-dvh pb-16 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-line bg-page/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <Link href="/home" className="text-lg font-bold tracking-tight text-ink">
            Raih<span className="text-accent">Hub</span>
          </Link>
          <nav aria-label="Navigasi utama" className="hidden gap-1 md:flex">
            {NAV.map(({ key, href, label, Icon }) => (
              <Link
                key={key}
                href={href}
                aria-current={active === key ? "page" : undefined}
                className={`flex items-center gap-2 rounded-inner px-3 py-1.5 text-sm transition-colors ${
                  active === key ? "bg-accent-soft font-semibold text-accent" : "text-muted hover:bg-surface hover:text-ink"
                }`}
              >
                <Icon width={16} height={16} />
                {label}
              </Link>
            ))}
          </nav>
          <form action={logout} className="ml-auto">
            <button type="submit" className="rounded-inner px-3 py-1.5 text-sm text-muted hover:bg-surface hover:text-ink">
              Keluar
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      <nav
        aria-label="Navigasi mobile"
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
            {key === "saved" ? <Icon filled={active === key} /> : <Icon />}
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

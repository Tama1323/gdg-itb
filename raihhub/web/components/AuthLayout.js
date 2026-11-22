import Link from "next/link";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-dvh md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="hidden flex-col justify-between border-r border-line bg-surface p-10 md:flex">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Raih<span className="text-accent">Hub</span>
        </Link>
        <div className="max-w-sm">
          <p className="mb-4 text-2xl font-semibold leading-snug">
            Beasiswa, magang, dan kompetisi yang diurutkan sesuai prodi, semester, dan minat kamu.
          </p>
          <p className="text-sm text-muted">
            Setiap peluang menampilkan tenggat, status, dan tautan resmi penyelenggara.
          </p>
        </div>
        <p className="text-xs text-muted">Tim Mabalang · GDG ITB</p>
      </aside>
      <main className="flex items-center px-4 py-10 md:px-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 block text-lg font-bold tracking-tight md:hidden">
            Raih<span className="text-accent">Hub</span>
          </Link>
          <h1 className="mb-1 text-2xl font-semibold">{title}</h1>
          <p className="mb-6 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}

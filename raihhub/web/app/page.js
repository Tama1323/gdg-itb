import Link from "next/link";
import { getSession } from "@/lib/session";

const STEPS = [
  {
    title: "Isi profil singkat",
    body: "Program studi, semester, minat, dan keahlian. Pengalaman dan CV boleh menyusul.",
  },
  {
    title: "Lihat daftar Untuk Kamu",
    body: "Peluang diurutkan dari yang paling relevan, lengkap dengan alasan singkat mengapa muncul.",
  },
  {
    title: "Cek tenggat dan tautan resmi",
    body: "Label Active, Closing Soon, dan Expired dihitung dari tenggat. Yang sudah lewat tidak tampil.",
  },
];

export default async function LandingPage() {
  const session = await getSession();
  const loggedIn = Boolean(session?.user || session?.needsRefresh);

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-6xl items-center px-4">
        <span className="text-lg font-bold tracking-tight">
          Raih<span className="text-accent">Hub</span>
        </span>
        <nav className="ml-auto flex items-center gap-2 text-sm">
          {loggedIn ? (
            <Link href="/home" className="rounded-inner bg-accent px-4 py-2 font-semibold text-page hover:bg-accent-hover">
              Buka dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="rounded-inner px-3 py-2 text-muted hover:bg-surface hover:text-ink">
                Masuk
              </Link>
              <Link href="/register" className="rounded-inner bg-accent px-4 py-2 font-semibold text-page hover:bg-accent-hover">
                Daftar
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:pt-20">
        <section>
          <p className="mb-3 text-sm font-semibold text-accent">Discover Opportunities That Match Your Potential</p>
          <h1 className="mb-5 max-w-xl text-4xl font-semibold md:text-5xl">
            Beasiswa yang cocok dengan prodi dan semester kamu, sebelum pendaftarannya tutup.
          </h1>
          <p className="mb-8 max-w-[55ch] text-lg text-muted">
            Info beasiswa, magang, dan kompetisi biasanya tersebar di media sosial dan sulit disaring. RaihHub
            mengumpulkannya dari situs penyelenggara dan agregator, lalu mengurutkannya sesuai profil kamu.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={loggedIn ? "/home" : "/register"}
              className="inline-flex h-11 items-center rounded-inner bg-accent px-6 font-semibold text-page hover:bg-accent-hover"
            >
              {loggedIn ? "Lihat rekomendasi" : "Mulai gratis"}
            </Link>
            {!loggedIn && (
              <Link
                href="/login"
                className="inline-flex h-11 items-center rounded-inner border border-line-strong px-6 font-medium hover:border-accent hover:text-accent"
              >
                Saya sudah punya akun
              </Link>
            )}
          </div>
        </section>

        <section aria-labelledby="cara-kerja" className="md:pt-4">
          <h2 id="cara-kerja" className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
            Cara kerja
          </h2>
          <ol className="border-y border-line">
            {STEPS.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 border-b border-line py-5 last:border-b-0">
                <span className="tabular text-lg text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="mb-1 font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-muted">
            Skor relevansi hanya untuk mengurutkan. RaihHub tidak memutuskan kelayakan; persyaratan resmi tetap
            ditampilkan apa adanya.
          </p>
        </section>
      </main>
    </div>
  );
}

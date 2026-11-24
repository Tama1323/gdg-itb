# GDG ITB — RaihHub

**RaihHub** (*Discover Opportunities That Match Your Potential*) adalah platform pencarian peluang mahasiswa Indonesia berbasis website yang dipersonalisasi untuk beasiswa, magang, dan kompetisi.

## Struktur Repositori

- **[`raihhub/web/`](raihhub/web/)**: Aplikasi web Next.js 16 + Tailwind CSS 4 (Auth, Onboarding, Home, Explore Two-Pane, Detail, Saved, Profile).
- **[`raihhub/scraper/`](raihhub/scraper/)**: Layanan Express untuk crawling sumber peluang, ekstraksi terstruktur Gemini, embedding `pgvector`, serta parsing CV.
- **[`raihhub/supabase/`](raihhub/supabase/)**: Skema dan migrasi SQL (`001_init.sql` s/d `004_raihhub_profile_and_matching.sql`).
- **[`docs/PRD.md`](docs/PRD.md)**: Product Requirements Document RaihHub v1.0.
- **[`.agents/plan/`](.agents/plan/)**: Rencana audit, arsitektur, dan pelacakan tugas aktif.

## Verifikasi Cepat

```powershell
cd raihhub/web
npm.cmd test
npm.cmd run build
```

Lihat panduan instalasi dan konfigurasi environment lengkap di [`raihhub/README.md`](raihhub/README.md).

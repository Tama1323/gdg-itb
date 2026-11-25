# GDG ITB — RaihHub & Rea-Linkin

Repositori ini berisi **RaihHub** (implementasi platform pencarian peluang mahasiswa oleh Tim Mabalang untuk GDG ITB berdasarkan [`docs/PRD.md`](docs/PRD.md)) beserta toolkit reverse engineering & rekonstruksi bersih **Rea-Linkin**.

---

## Tentang RaihHub

**RaihHub** (*Discover Opportunities That Match Your Potential*) adalah platform web terpersonalisasi untuk membantu mahasiswa Indonesia menemukan peluang **beasiswa**, **magang**, dan **kompetisi** yang relevan dengan latar belakang akademik, minat, keahlian, pengalaman, dan preferensi mereka.

RaihHub mengusung pendekatan **Personalized Discovery as Default, Open Exploration as an Option**: daftar rekomendasi personal menjadi tampilan utama, namun pengguna tetap bebas menjelajahi seluruh peluang yang tersedia tanpa dibatasi profilnya.

### Fitur Utama

- **Crawler & Ekstraksi Terstruktur (`raihhub/scraper`)**:
  - Merayapi situs penyelenggara dan agregator secara berkala (default setiap 12 jam via `node-cron`, serta dapat dipicu lewat endpoint `/run`).
  - Mengekstrak informasi peluang secara terstruktur (judul, kategori, penyelenggara, tenggat, syarat, program studi, rentang semester, pengalaman yang diharapkan, lokasi, sistem kerja, kompensasi, cakupan, dan manfaat) menggunakan Google Gemini dengan validasi skema Zod.
  - Menghasilkan vector embedding (`gemini-embedding-001`) dan menyimpannya ke Supabase (`pgvector`).
- **Autentikasi & Onboarding Profil (`raihhub/web`)**:
  - Registrasi, login, dan logout melalui Next.js Server Actions dengan penyimpanan sesi di cookie `httpOnly` dan penegakan Row Level Security (RLS) Supabase.
  - Pengisian biodata mahasiswa (nama, universitas, fakultas, program studi, jenjang, semester, tahun masuk), minat bidang, tujuan, daftar keahlian, serta riwayat pengalaman (organisasi, proyek, kompetisi, kerja/magang).
  - Unggah CV (PDF) ke Supabase Storage dan ekstraksi keahlian/ringkasan otomatis menggunakan Gemini melalui layanan scraper (`/cv/parse`).
- **Skor Relevansi Transparan**:
  - Menghitung skor kecocokan di domain layer (`raihhub/web/lib/domain/relevance.mjs`) berdasarkan 5 parameter berbobot: **Minat (25%)**, **Keahlian (25%)**, **Program Studi (20%)**, **Semester (15%)**, dan **Pengalaman (15%)**.
  - Parameter tanpa data dinormalisasi (tidak dianggap nol). Program studi dan semester dinilai secara deterministik, sedangkan minat, keahlian, dan pengalaman memadukan pencocokan tag serta kemiripan embedding.
- **Home, Explore, Detail, Saved & Status Tenggat**:
  - Halaman **Home** (`/home`) untuk rekomendasi *Untuk Kamu*, **Explore** (`/explore`) untuk pencarian & filter seluruh peluang, **Detail** (`/opportunities/[id]`) dengan persyaratan lengkap dan tautan resmi/pendaftaran, serta **Saved** (`/saved`) untuk menyimpan peluang.
  - Status tenggat (**Active**, **Closing Soon** ≤ 7 hari, **Expired**) dihitung berdasarkan zona waktu WIB; peluang kedaluwarsa otomatis tidak ditampilkan di Home maupun Explore.
- **Toolkit Rea-Linkin (`Rea-Linkin/`)**:
  - Modul reverse-engineering (triage artefak, analisis biner/web/mobile, rekonstruksi clean-architecture, audit Anti-Slop UI) lengkap dengan 6 skill modular di `Rea-Linkin/.claude/skills/` serta verifikasi workspace otomatis.

---

## Tech Stack

- **Web Frontend (`raihhub/web`)**: Next.js 16 (`^16.4.6`), React 19 (`^19.3.1`), Tailwind CSS 4 (`^4.3.5`), `@supabase/supabase-js` (`^2.119.2`), Node.js native test runner (`node --test`).
- **Scraper & AI API (`raihhub/scraper`)**: Node.js (ESM), Express 5 (`^5.3.0`), `@google/genai` (`^3.6.1`), Zod (`^4.6.7`), Cheerio (`^1.2.0`), Axios (`^1.21.1`), `node-cron`, `robots-parser`, `dotenv`, `ora`.
- **Database, Auth & Storage**: Supabase (PostgreSQL, Auth, Storage bucket `cv`, `pgvector`).
- **Model AI**: Google Gemini (ekstraksi teks & parsing CV, serta embedding `gemini-embedding-001`).

---

## Struktur Proyek

```text
gdg-itb/
├── docs/
│   └── PRD.md                  # Product Requirements Document RaihHub v1.0
├── raihhub/
│   ├── .env.example            # Template environment variables (shared web & scraper)
│   ├── README.md               # Dokumentasi teknis singkat RaihHub
│   ├── supabase/               # Skrip migrasi SQL (001 s.d. 004)
│   ├── scraper/                # Layanan Express crawler, ekstraksi Gemini, embedding, API CV/profil
│   └── web/                    # Aplikasi Next.js (landing, auth, onboarding, home, explore, saved, profile)
├── Rea-Linkin/                 # Toolkit reverse engineering & clean reconstruction
│   ├── SKILL.md                # Master orchestrator playbook
│   ├── SKILL_SUMMARY.md        # Router ringkasan skill
│   ├── TASKS.md                # Tracker eksekusi bertahap
│   ├── reconstruction/         # Kode rekonstruksi bersih & golden oracle tests
│   ├── reports/                # Template & hasil laporan dossier
│   ├── scripts/                # Skrip init-target & verify-workspace
│   └── targets/                # Artefak target (raw & extracted)
├── scripts/                    # Skrip guard workspace root
├── AGENTS.md                   # Panduan eksekusi agen workspace
└── CLAUDE.md                   # Instruksi perintah & pengecekan workspace
```

---

## Konfigurasi Environment

Salin file contoh [`raihhub/.env.example`](raihhub/.env.example) menjadi `raihhub/.env.local` (file `.env.local` diabaikan oleh Git dan dipakai bersama oleh `raihhub/scraper` dan `raihhub/web`).

Variabel utama yang tersedia di `raihhub/.env.example`:
- **Supabase**: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (hanya dipakai di sisi server, tidak pernah dikirim ke browser).
- **Gemini AI**: `GEMINI_API_KEY`, `GEMINI_MODELS`, `GEMINI_TIMEOUT_MS`, `GEMINI_EMBED_MODEL` (opsi nonaktif sementara: `AI_EXTRACT=off`, `EMBEDDINGS=off`).
- **Pencarian Discovery (opsional)**: `SERPER_API_KEY`, `BRAVE_API_KEY` (jika kosong, scraper memakai pencarian gratis; dapat dimatikan dengan `FREE_SEARCH=off`).
- **Pengaturan Scraper & Server**: `PORT` (default `5000`), `CRON_SCHEDULE` (default `0 */12 * * *`), `RUN_ON_START` (`true`/`false`), `CORS_ORIGIN` (default `http://localhost:3000`), `MAX_RESULTS`, `PAGES_PER_DOMAIN`, `PAGES_PER_DISCOVERED`, `DELAY_MS`.
- **Integrasi Web ke Scraper**: `SCRAPER_URL` (opsional, default `http://localhost:5000` untuk parsing CV & refresh embedding profil).

---

## Instalasi & Menjalankan

> **Catatan Windows PowerShell:** Gunakan `npm.cmd` apabila eksekusi `npm.ps1` diblokir oleh policy PowerShell.

### 1. Siapkan Database Supabase
Buka **Supabase → SQL Editor**, lalu jalankan file migrasi di `raihhub/supabase/` secara berurutan:
1. `001_init.sql`
2. `002_official_url.sql`
3. `003_open_detail_first.sql`
4. `004_raihhub_profile_and_matching.sql`

### 2. Siapkan File Environment
Salin `raihhub/.env.example` ke `raihhub/.env.local` dan lengkapi kredensial Supabase serta `GEMINI_API_KEY`.

### 3. Jalankan Layanan Scraper (`raihhub/scraper`)
```powershell
cd raihhub/scraper
npm.cmd install
npm.cmd start
```
Secara default `RUN_ON_START=true` akan langsung menjalankan siklus crawling saat server dimulai. Ubah `RUN_ON_START=false` di `raihhub/.env.local` jika hanya ingin mengaktifkan endpoint API CV dan profil.

### 4. Jalankan Aplikasi Web (`raihhub/web`)
```powershell
cd raihhub/web
npm.cmd install
npm.cmd run dev
```
Buka `http://localhost:3000` di browser. Fitur unggah CV dan embedding profil membutuhkan layanan scraper aktif; tanpa scraper, perhitungan skor relevansi tetap berjalan menggunakan pencocokan tag dan aturan.

---

## Pengujian & Verifikasi

- **Tes & Build Web RaihHub**:
  ```powershell
  cd raihhub/web
  npm.cmd test
  npm.cmd run build
  ```
- **Verifikasi Workspace Rea-Linkin**:
  ```powershell
  node Rea-Linkin/scripts/verify-workspace.mjs
  ```

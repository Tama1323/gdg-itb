# Workspace Instructions (`CLAUDE.md`)

Repositori ini berisi aplikasi web, layanan scraper, dan migrasi database **RaihHub** di [`raihhub/`](raihhub/).

## Commands & Checks
- Jalankan unit test domain web:
  `cd raihhub/web && npm.cmd test`
- Jalankan dev server web:
  `cd raihhub/web && npm.cmd run dev`
- Verifikasi production build web:
  `cd raihhub/web && npm.cmd run build`
- Jalankan layanan scraper (opsional untuk CV parsing & embedding):
  `cd raihhub/scraper && npm.cmd start`

## Dokumen Utama
- Spesifikasi produk: [`docs/PRD.md`](docs/PRD.md)
- Rencana & daftar tugas aktif: [`.agents/plan/PLAN.md`](.agents/plan/PLAN.md) & [`.agents/plan/TASK.md`](.agents/plan/TASK.md)
- Panduan teknis sistem: [`raihhub/README.md`](raihhub/README.md)

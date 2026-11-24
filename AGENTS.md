# Workspace Guidelines (`AGENTS.md`)

Proyek utama repositori ini adalah **RaihHub** ([`raihhub/`](raihhub/)), platform pencarian peluang mahasiswa Indonesia (beasiswa, magang, kompetisi) yang dipersonalisasi sesuai [`docs/PRD.md`](docs/PRD.md).

## Panduan Eksekusi
1. **Perencanaan & Pelacakan**: Selalu periksa dan perbarui [`.agents/plan/PLAN.md`](.agents/plan/PLAN.md) serta [`.agents/plan/TASK.md`](.agents/plan/TASK.md) sebelum mengubah kode fitur atau arsitektur.
2. **Eksekusi Bertahap**: Kerjakan satu fase/milestone per iterasi dan verifikasi sebelum lanjut ke tahap berikutnya.
3. **Windows PowerShell**: Gunakan `npm.cmd`, `npx.cmd`, atau `node` langsung jika `.ps1` diblokir.
4. **Verifikasi Deterministik**: Jalankan `npm.cmd test` dan `npm.cmd run build` di dalam `raihhub/web/` sebelum menyatakan tugas selesai.

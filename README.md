# GDG ITB — Rea-Linkin

Repositori ini memuat toolkit dan lingkungan reverse engineering **Rea-Linkin** untuk kompetisi GDG ITB.

## Struktur Repositori

- **[`Rea-Linkin/`](Rea-Linkin/)**: Modul utama reverse-engineering, triage biner/web/mobile, rekonstruksi clean-architecture, dan pelaporan Anti-Slop.
  - [`Rea-Linkin/SKILL.md`](Rea-Linkin/SKILL.md): Master orchestrator playbook yang dapat disesuaikan per tantangan.
  - [`Rea-Linkin/SKILL_SUMMARY.md`](Rea-Linkin/SKILL_SUMMARY.md): Router ringkasan skill cepat (hemat token).
  - [`Rea-Linkin/TASKS.md`](Rea-Linkin/TASKS.md): Tracker eksekusi bertahap (Task -> Subtask -> Gate).
  - [`Rea-Linkin/.claude/skills/`](Rea-Linkin/.claude/skills/): 6 skill modular (`rea-triage-and-evidence`, `rea-native-binaries`, `rea-web-js-electron`, `rea-mobile-and-runtime`, `clean-code-reconstruction`, `anti-slop-ui`).
  - [`Rea-Linkin/targets/raw/`](Rea-Linkin/targets/raw/): Tempat meletakkan artefak target mentah.
  - [`Rea-Linkin/reconstruction/`](Rea-Linkin/reconstruction/): Kode rekonstruksi bersih dan pengujian golden oracle.
  - [`Rea-Linkin/reports/`](Rea-Linkin/reports/): Laporan dossier teknis Anti-Slop.

## Verifikasi Cepat

Untuk memvalidasi integritas workspace kapan saja:
```powershell
node Rea-Linkin/scripts/verify-workspace.mjs
```


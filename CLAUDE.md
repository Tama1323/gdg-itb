# Workspace Instructions (`CLAUDE.md`)

Toolkit reverse-engineering dan seluruh modul operasional berada di subfolder [`Rea-Linkin/`](Rea-Linkin/).

## Commands & Checks
- Verifikasi workspace utama:
  `node Rea-Linkin/scripts/verify-workspace.mjs`
- Inisialisasi target baru:
  `node Rea-Linkin/scripts/init-target.mjs --name "<Name>" --type "<type>" --path "Rea-Linkin/targets/raw/<file>" --goal "<Goal>"`
- Tes rekonstruksi oracle:
  `node --test Rea-Linkin/reconstruction/tests/*.test.mjs`
- Audit Anti-Slop UI & report:
  `node Rea-Linkin/.claude/skills/anti-slop-ui/scripts/audit-anti-slop.mjs Rea-Linkin/reconstruction Rea-Linkin/reports`

## Konvensi & Aturan Utama
Lihat [`Rea-Linkin/CLAUDE.md`](Rea-Linkin/CLAUDE.md), [`Rea-Linkin/SKILL_SUMMARY.md`](Rea-Linkin/SKILL_SUMMARY.md), dan [`Rea-Linkin/TASKS.md`](Rea-Linkin/TASKS.md).


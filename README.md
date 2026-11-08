# REA Reverse-Engineering & Clean Reconstruction Workspace (`d:/Lomba/itb`)

Workspace ini telah disiapkan secara modular berdasarkan repositori **[morluto/rea (Reverse Engineer Anything)](https://github.com/morluto/rea)**, pedoman **[Skill Creator](skill-creator/SKILL.md)**, serta **Claude Code & Antigravity Best Practices** (kombinasi instruksi non-deterministik yang ringkas + *deterministic hooks* dan *verification gates*).

---

## 1. Paket 6 Skill Modular (`.claude/skills/` & `.agents/skills.json`)

Monolit `reverse-engineer-anything` dari `morluto/rea` telah dipecah menjadi **6 skill spesifik** dengan *progressive disclosure* (`references/`, `scripts/`, dan `evals/`) agar hemat *context window* dan tajam saat dipicu:

1. **[`rea-triage-and-evidence`](.claude/skills/rea-triage-and-evidence/SKILL.md)** — Klasifikasi artefak awal (30+ format), *summary-first paging* (`parent_evidence_id`), pemisahan ketat `observed` vs `derived` vs `inferred` vs `unknown`, serta *recovery* koneksi MCP/CLI REA.
2. **[`rea-native-binaries`](.claude/skills/rea-native-binaries/SKILL.md)** — Reverse engineering biner `PE`, `ELF`, `Mach-O`, `Go`, `Rust`, `.NET` Managed & NativeAOT, Unity `IL2CPP`, `WASM`, `EVM`, `PyInstaller`/`.pyc`, serta firmware (Ghidra, IDA, Hopper, Kuna, Rizin, `objdump`).
3. **[`rea-web-js-electron`](.claude/skills/rea-web-js-electron/SKILL.md)** — Analisis aplikasi JavaScript/SPA, pemulihan bundle ter-minifikasi, aplikasi Electron (`.asar`, IPC main-preload-renderer, fuses), rekaman `.har`/`.saz`/`.pcap`, SQLite, dan pembuatan bundle `AgentEnv`.
4. **[`rea-mobile-and-runtime`](.claude/skills/rea-mobile-and-runtime/SKILL.md)** — Analisis Android `.apk` (JADX, ProGuard/R8 `mapping.txt`, jembatan JNI `.so`, tanda tangan v1–v3.1), Apple `.app`/`.ipa`/`.ips`, serta observasi runtime terkontrol (CDP, Frida, LLDB, GDB/Rizin).
5. **[`clean-code-reconstruction`](.claude/skills/clean-code-reconstruction/SKILL.md)** — Arsitektur rekonstruksi bersih (*inward dependency*: `domain <- application <- adapters`), normalisasi satu pintu di *boundary*, algebra error `Result<T, E>`, dan pengujian ekuivalensi berbasis *golden oracle vectors*.
6. **[`anti-slop-ui`](.claude/skills/anti-slop-ui/SKILL.md)** — Standar desain **Anti-AI-Slop**: tipografi terkalibrasi (`Plus Jakarta Sans`/`Satoshi` + `JetBrains Mono` `tabular-nums` khusus data nyata), larangan gradien ungu/neon & emoji mentah, 3 palet token semantik (*Paper & Steel*, *Forensic Obsidian*, *Slate & Verdigris*), tata letak asimetris/garis tipis tanpa tumpukan kartu bersarang, dan skrip penguji otomatis [`audit-anti-slop.mjs`](.claude/skills/anti-slop-ui/scripts/audit-anti-slop.mjs).

*(Master orchestrator yang siap Anda ubah sesuai skenario eksekusi berada di [`SKILL.md`](SKILL.md), sedangkan `skill-creator` asli tersimpan utuh di [`skill-creator/SKILL.md`](skill-creator/SKILL.md).)*

---

## 2. Cara Menyesuaikan Saat Eksekusi Lomba / Proyek

Saat target eksekusi diberikan:

1. **Taruh file mentah target** (`.exe`, `.elf`, `.asar`, `.apk`, `.har`, `.pcap`, `.wasm`, dll.) ke dalam folder `targets/raw/`.
2. **Jalankan inisialisasi target satu perintah**:
   ```powershell
   node scripts/init-target.mjs --name "NamaTarget" --type electron --path "targets/raw/app.asar" --palette forensic-obsidian --goal "Lacak protokol autentikasi dan rekonstruksi klien bersih"
   ```
   Perintah ini otomatis menghitung dan mengunci hash `SHA-256` artefak asli ke [`re.config.json`](re.config.json) dan [`evidence/ledger.json`](evidence/ledger.json), serta memperbarui [`SPEC.md`](SPEC.md).
3. **Sesuaikan [`SKILL.md`](SKILL.md) atau [`SPEC.md`](SPEC.md)** bila ada aturan khusus lomba (misalnya *static-only* tanpa eksekusi biner, bahasa target Python/Rust/React, atau batas waktu).
4. **Jalankan pengecekan deterministik kapan saja**:
   ```powershell
   node scripts/verify-workspace.mjs
   ```

---

## 3. Penegakan Deterministik (Claude Code & Antigravity)

Sesuai prinsip *Deterministic vs Non-Deterministic Instructions*:
- **Proteksi Artefak Asli (`PreToolUse` Hook & Deny Rules)**: [`.claude/settings.json`](.claude/settings.json), [`.agents/hooks.json`](.agents/hooks.json), dan [`scripts/guard-raw-targets.mjs`](scripts/guard-raw-targets.mjs) memblokir segala percobaan edit/timpa ke `targets/raw/**` maupun pembacaan `.env*`.
- **Verifikasi Otomatis (`Stop` Hook & Gate)**: [`scripts/verify-workspace.mjs`](scripts/verify-workspace.mjs) memvalidasi keutuhan SHA-256 target mentah, sitasi provenans di `evidence/ledger.json`, kemurnian import `domain/`, *unit/oracle tests*, serta audit Anti-Slop UI (mengeluarkan *exit code* `2` bila gagal agar agen memperbaiki pekerjaannya sendiri sebelum berhenti).
- **Subagen Pereview Independen**: [`.claude/agents/reviewer.md`](.claude/agents/reviewer.md) (`Read, Grep, Glob` *only*) siap dipanggil untuk mengaudit hasil kerja terhadap `SPEC.md` tanpa bias percakapan utama.


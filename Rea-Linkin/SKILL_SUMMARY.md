# Skill Summary & Zero-Token-Waste Router (`SKILL_SUMMARY.md`)

> **Token-Conservation Rule**: Read this single index first to match the user's prompt to the right skill(s). Load **only** the matched `SKILL.md` for the active subtask—never bulk-read unselected skills or `references/` files.

---

## 1. Prompt-to-Skill Matching Matrix

| User Prompt Cues / Target Extension | Primary Skill to Load | On-Demand Reference (Load Only If Needed) |
| :--- | :--- | :--- |
| Unknown target, initial file drop, `.zip`/`.dmg`/PyInstaller/Bun, `ev_...` provenance, REA MCP/CLI error or timeout | [`.claude/skills/rea-triage-and-evidence/SKILL.md`](.claude/skills/rea-triage-and-evidence/SKILL.md) | `target-routing-matrix.md` (format lookup), `recovery-and-deadlines.md` (timeouts/CLI fallback) |
| `.exe`, `.dll`, `.elf`, `.so`, `.dylib`, `.ko`, `.wasm`, `.pyc`, `.beam`, `.gguf`, Go/Rust/.NET/IL2CPP/EVM/firmware, Ghidra/IDA/Rizin/objdump | [`.claude/skills/rea-native-binaries/SKILL.md`](.claude/skills/rea-native-binaries/SKILL.md) | `providers-and-static-inspectors.md` (Ghidra checkpoints, Rizin `-n -m`, .NET/IL2CPP/WASM) |
| Website, SPA, minified `.js`, Electron `.asar`, preload/IPC/fuses, `.har`, `.saz`, `.pcap`, `.sqlite`, `AgentEnv` | [`.claude/skills/rea-web-js-electron/SKILL.md`](.claude/skills/rea-web-js-electron/SKILL.md) | `js-graph-and-captures.md` (`node_id` JSON views, HAR `api-surface`, version diffing) |
| Android `.apk`/`.aab`, DEX/JADX, `mapping.txt`, JNI `.so`, Apple `.app`/`.ipa`/`.ips`, live CDP/Frida/LLDB/GDB/Rizin | [`.claude/skills/rea-mobile-and-runtime/SKILL.md`](.claude/skills/rea-mobile-and-runtime/SKILL.md) | `mobile-and-dynamic-safety.md` (JADX timeouts, debugger TTY & cleanup rules) |
| Implement, port, refactor, clean up decompiled/minified logic, write unit/oracle tests, structure `reconstruction/src/` | [`.claude/skills/clean-code-reconstruction/SKILL.md`](.claude/skills/clean-code-reconstruction/SKILL.md) | `clean-architecture-patterns.md` (`Result<T,E>`, boundary parser, `node:test` oracle) |
| HTML, CSS, React/Next/Tailwind, dashboard, UI clone, SVG diagram, report/dossier styling, review UI taste | [`.claude/skills/anti-slop-ui/SKILL.md`](.claude/skills/anti-slop-ui/SKILL.md) | `design-tokens.css` (3 palettes), `anti-slop-checklist.md`, `scripts/audit-anti-slop.mjs` |
| Configure target profile, competition setup, switch execution mode | [`SKILL.md`](SKILL.md) | [`re.config.json`](re.config.json), [`SPEC.md`](SPEC.md) |
| Create, benchmark, or optimize a brand-new skill | [`skill-creator/SKILL.md`](skill-creator/SKILL.md) | Eval & description-optimization workflow |

---

## 2. Executive Digest of Every Skill (Quick Context Without Loading Full Files)

1. **`rea-triage-and-evidence`**: Routes 30+ artifact types to the lightest REA tool first; enforces `"detail": "summary"` + `parent_evidence_id` paging so large outputs never flood context; separates `observed`, `derived`, `inferred`, and `unknown` in `evidence/ledger.json`.
2. **`rea-native-binaries`**: Runs zero-engine static header/import/hardening/Go/Rust checks before opening Ghidra/IDA/Hopper/Kuna; distinguishes loader-fixed memory (`read_bytes`) from raw file offsets; closes native sessions (`close_binary`) immediately after queries.
3. **`rea-web-js-electron`**: Analyzes `.asar` and JS trees summary-first (`source_paths` / `node_id` paging); pairs Electron IPC channels only on unique exact string literals; projects `.har` captures via `api-surface` and exports `AgentEnv` bundles safely.
4. **`rea-mobile-and-runtime`**: Inspects APK v1–v3.1 signatures, JADX classes/methods (with R8 `mapping_path`), and DEX-to-`.so` JNI candidates statically; bounds any CDP, Frida, LLDB, or Linux GDB/Rizin runtime probe with explicit timeouts and cleanup verification.
5. **`clean-code-reconstruction`**: Enforces inward dependencies (`domain <- application <- adapters`), single-boundary input parsing, tagged `Result<T, E>` errors (no raw string throws or silent zeros), domain-honest naming with `ev_...` provenance docblocks, and `node:test` golden-vector checks.
6. **`anti-slop-ui`**: Eliminates AI UI clichés—pairs `Plus Jakarta Sans`/`Satoshi` (or `Source Serif 4` for dossiers) with `JetBrains Mono` (`tabular-nums` on real hex/metrics only, never `Inter` or mono eyebrows); enforces 1 restrained accent (`paper-steel` / `forensic-obsidian` / `slate-verdigris`), zero purple/neon gradients, zero `#000000`, zero emojis, asymmetric/hairline layouts, concentric radii, `100dvh`, and all 6 UI states.

---

## 3. Standard Multi-Skill Combinations (By Task Archetype)

- **Binary Algorithm Reconstruction**: `rea-triage-and-evidence` -> `rea-native-binaries` -> `clean-code-reconstruction`
- **Web / Electron Feature Clone**: `rea-triage-and-evidence` -> `rea-web-js-electron` -> `clean-code-reconstruction` -> `anti-slop-ui`
- **Android APK + Native `.so` Audit**: `rea-triage-and-evidence` -> `rea-mobile-and-runtime` -> `rea-native-binaries`
- **Investigation Report / Interactive Dossier**: `rea-triage-and-evidence` -> `anti-slop-ui`


---
name: rea-execution-playbook
description: >-
  Customizable master reverse-engineering execution playbook for this workspace. Orchestrates
  target triage, REA binary/web/mobile/capture analysis, Clean Code reconstruction, and Anti-Slop
  UI/report delivery according to re.config.json and SPEC.md. Read this file whenever starting or
  adapting a reverse-engineering task in d:/Lomba/itb.
---

# Reverse-Engineering Execution Playbook (`d:/Lomba/itb`)

This file is the **editable master orchestrator** for reverse-engineering tasks in this workspace. When the actual competition challenge or target arrives, update the **Editable Execution Profile** below (or run `node scripts/init-target.mjs`) so every agent session immediately adapts to the target's constraints.

*(Looking for the original Skill Creator guide? It is preserved intact at [`skill-creator/SKILL.md`](skill-creator/SKILL.md).)*

---

## Editable Execution Profile (Sesuaikan Saat Eksekusi)

```yaml
target_name: "UNSET — run `node scripts/init-target.mjs` or edit here"
target_type: "auto"           # auto | native | web-js | electron | android | apple | dotnet | firmware | capture
target_raw_path: "targets/raw/"
execution_mode: "static-first" # static-only | static-first | passive-capture | full-reconstruction
reconstruction_stack: "node-esm" # node-esm | typescript-react | python | c-cpp | rust | custom
ui_palette: "paper-steel"     # paper-steel | forensic-obsidian | slate-verdigris
deliverables:
  - "evidence/ledger.json"    # Provenance-backed findings & unknowns
  - "reconstruction/"         # Clean-architecture implementation + golden oracle tests
  - "reports/dossier-template.html" # Anti-Slop technical dossier / interactive demo
```

---

## Modular Skill Stack (Load Only What the Target Needs)

> **Zero-Token-Waste Rule**: Always check [`SKILL_SUMMARY.md`](SKILL_SUMMARY.md) first to match the user's prompt and load **only** the 1–2 required `SKILL.md` files for the current step. Track every stage via [`TASKS.md`](TASKS.md) (**Task -> Subtask -> Gate**) instead of executing everything at once.

| Phase / Domain | Skill Location | When to Load |
| :--- | :--- | :--- |
| **1. Triage & Provenance** | [`.claude/skills/rea-triage-and-evidence/SKILL.md`](.claude/skills/rea-triage-and-evidence/SKILL.md) | First contact with any artifact, choosing REA MCP/CLI tools, summary-first paging, timeout recovery, or updating `evidence/ledger.json`. |
| **2A. Native, .NET & Firmware** | [`.claude/skills/rea-native-binaries/SKILL.md`](.claude/skills/rea-native-binaries/SKILL.md) | PE, ELF, Mach-O, Go, Rust, Managed .NET, NativeAOT, Unity IL2CPP, WASM, EVM, PyInstaller/.pyc, firmware, Ghidra/IDA/Hopper/Rizin/objdump. |
| **2B. Web, JS, Electron & HAR** | [`.claude/skills/rea-web-js-electron/SKILL.md`](.claude/skills/rea-web-js-electron/SKILL.md) | Websites, SPAs, minified JS bundles, Electron `.asar`/IPC/fuses, `.har`/`.saz`/`.pcap`, SQLite snapshots, or AgentEnv exports. |
| **2C. Mobile & Dynamic Runtime** | [`.claude/skills/rea-mobile-and-runtime/SKILL.md`](.claude/skills/rea-mobile-and-runtime/SKILL.md) | Android `.apk`/JADX/JNI/signatures, Apple `.app`/`.ipa`/`.ips`, or controlled runtime probes (CDP, Frida, LLDB, GDB/Rizin, process capture). |
| **3. Clean Code Reconstruction** | [`.claude/skills/clean-code-reconstruction/SKILL.md`](.claude/skills/clean-code-reconstruction/SKILL.md) | Translating decompiled/minified findings into `reconstruction/src/{domain,application,adapters}` with `Result<T,E>` and golden oracle tests. |
| **4. Anti-Slop UI & Dossier** | [`.claude/skills/anti-slop-ui/SKILL.md`](.claude/skills/anti-slop-ui/SKILL.md) | Building or styling any reconstructed frontend, interactive tool, SVG diagram, or HTML report without AI visual clichés. |

---

## Execution Workflow (Step-by-Step)

### Phase 1 — Initialize & Pin Ground Truth
1. Place original binaries, packages, or captures inside `targets/raw/` (protected as read-only by deterministic `PreToolUse` hooks).
2. Register and hash the target:
   ```powershell
   node scripts/init-target.mjs --name "<TargetName>" --type "<target_type>" --path "targets/raw/<artifact>" --goal "<Goal>"
   ```
3. Align on scope and acceptance criteria in [`SPEC.md`](SPEC.md). If requirements are open-ended, interview the user briefly first and lock `SPEC.md` before writing reconstruction code.

### Phase 2 — Evidence-Driven Reverse Engineering
1. Activate `rea-triage-and-evidence` plus the matching domain skill (`2A`, `2B`, or `2C`).
2. Start with lightweight target-free headers/inventories and `"detail": "summary"` views before launching heavy disassemblers or runtime probes.
3. Redirect large CLI Evidence outputs into `evidence/bundles/<slug>.evidence.json` rather than printing multi-megabyte JSON into chat context.
4. Record every verified claim, `ev_...` reference, byte/line range, and open `unknown` inside [`evidence/ledger.json`](evidence/ledger.json).

### Phase 3 — Clean Code Reconstruction & Anti-Slop Delivery
1. Implement recovered algorithms and protocols as pure, deterministic modules in `reconstruction/src/domain/`, keeping I/O parsers in `adapters/` and presentation in `ui/`.
2. Style any UI or report using [`anti-slop-ui`](.claude/skills/anti-slop-ui/SKILL.md) tokens (`Plus Jakarta Sans` / `Satoshi` + `JetBrains Mono` `tabular-nums`, single restrained accent, asymmetric/left-aligned structure, concentric radii, zero emojis, zero purple gradients).
3. Add golden-vector equivalence tests in `reconstruction/tests/` derived from observed target evidence.

### Phase 4 — Deterministic Gate & Independent Spec Review
1. Run the workspace verification suite and confirm exit code `0`:
   ```powershell
   node scripts/verify-workspace.mjs
   ```
2. Before final sign-off, run an independent read-only review against `SPEC.md` and `evidence/ledger.json` (via the `reviewer` subagent in [`.claude/agents/reviewer.md`](.claude/agents/reviewer.md)) to catch unbacked inferences, Clean Code boundary leaks, or UI slop.

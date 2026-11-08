# Step-by-Step Execution Tracker (`TASKS.md`)

> **Execution Rule**: Never execute an entire multi-step request in one monolithic pass. Decompose every user prompt into **Tasks -> Subtasks -> Verification Gate** below, execute **one Task at a time**, verify its output, update status (`[ ]` pending, `[-]` active, `[x]` verified, `[!]` blocked), and checkpoint with the user before advancing when scope or design decisions arise.

## Active Goal
- **Prompt / Objective**: Bersihkan folder workspace, hapus duplikasi file, rapikan struktur, dan pertahankan integrasi Claude Code & Antigravity.
- **Matched Skills** *(from `SKILL_SUMMARY.md`)*: `clean-code-reconstruction`

---

## Workspace Cleanup & Deduplication Plan

### [x] Task 1: Audit File Structure & Identify Duplications
- [x] **1.1** Scan recursive file tree across all directories (`.agents`, `.claude`, `skill-creator`, `scripts`, etc.).
- [x] **1.2** Identify duplicate files: `skill-creator/SKILL_SUMMARY.md` (duplicate of root `SKILL_SUMMARY.md`) and `.agents/rules/execution-and-token-discipline.md` (duplicate of `.claude/rules/execution-and-token-discipline.md`).
- [x] **1.3** Verify Antigravity and Claude Code integration surfaces (`.agents/skills.json`, `.agents/hooks.json`, `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`).
- **Gate 1**: Audit complete with zero unintended file deletions identified.

### [x] Task 2: Safe Deduplication & Reference Consolidation
- [x] **2.1** Remove duplicate `skill-creator/SKILL_SUMMARY.md` and keep single canonical `SKILL_SUMMARY.md` at root.
- [x] **2.2** Remove duplicate `.agents/rules/execution-and-token-discipline.md` and empty `.agents/rules/` dir; keep canonical rules under `.claude/rules/` referenced by `AGENTS.md`.
- [x] **2.3** Fix hook path in `.agents/hooks.json` from `node ../scripts/...` to `node scripts/guard-raw-targets.mjs` for workspace-root consistency.
- [x] **2.4** Update references in `CLAUDE.md`, `AGENTS.md`, `SKILL.md`, `.claude/rules/execution-and-token-discipline.md`, and `scripts/verify-workspace.mjs` to point cleanly to the single canonical files.
- **Gate 2**: All references resolve cleanly to single-source files without broken paths.

### [x] Task 3: Deterministic Verification Gate
- [x] **3.1** Run `node scripts/verify-workspace.mjs` to verify raw target SHA-256, evidence ledger, Clean Architecture imports, and anti-slop rules.
- [x] **3.2** Verify `git status` to ensure only intended deduplication and consolidation occurred.
- [x] **3.3** Report concise status with absolute links.
- **Gate 3**: All checks pass (`exit 0`), zero duplicate files remaining, dual Claude/Antigravity integration intact.

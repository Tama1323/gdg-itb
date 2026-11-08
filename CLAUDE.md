# Workspace Instructions (`CLAUDE.md`)

## Commands & Checks
- Initialize / switch reverse-engineering target:
  `node scripts/init-target.mjs --name "<Name>" --type "<type>" --path "targets/raw/<file>" --goal "<Goal>"`
- Run full workspace verification gate (integrity + clean-architecture + tests + anti-slop):
  `node scripts/verify-workspace.mjs`
- Run a single oracle test file:
  `node --test reconstruction/tests/smoke.test.mjs`
- Run Anti-Slop UI & report auditor standalone:
  `node .claude/skills/anti-slop-ui/scripts/audit-anti-slop.mjs reconstruction reports`
- Run REA CLI without global install (Windows PowerShell Gotcha below):
  `npx.cmd -y rea-agents@latest <command> <target-path> --json`

## Host & Environment Gotchas
- **Windows PowerShell `.ps1` restriction**: PowerShell blocks `npm.ps1` and `npx.ps1` on this machine (`PSSecurityException`). Always invoke `npm.cmd`, `npx.cmd`, or `node <script>.mjs` directly.
- **Node.js `v24.19.0`**: Built-in `node:test`, `node:assert/strict`, and `node:sqlite` (`>=24.15`) are available natively without extra npm installs.
- **Large REA CLI outputs**: Never print raw multi-megabyte `rea ... --json` application graphs to stdout; redirect to `evidence/bundles/<name>.json` and query compact slices via `inspect-analysis-view`.

## Non-Negotiable Conventions
- **Zero-Waste Skill Matching (`SKILL_SUMMARY.md` First)**: Always check [`SKILL_SUMMARY.md`](SKILL_SUMMARY.md) first to match user prompts to the exact skill(s) without reading unselected `SKILL.md` or `references/` files.
- **Mandatory Step-by-Step Execution (`TASKS.md`)**: Never execute multi-part work all at once. Decompose every request into **Tasks, Subtasks, and Verification Gates** in [`TASKS.md`](TASKS.md), execute one Task stage at a time, and verify before advancing (see [`.claude/rules/execution-and-token-discipline.md`](.claude/rules/execution-and-token-discipline.md)).
- **CLI-Grade Conciseness & Tool Batching**: Answer in <4 lines without preamble/postamble unless detail is requested; always use **absolute file paths**; batch independent `Read`/`Grep`/`Glob` calls in parallel; never `git commit` or `git push` unless explicitly instructed; refuse malicious/malware tasks.
- **Master Playbook & Config**: Read [`SKILL.md`](SKILL.md), [`re.config.json`](re.config.json), and [`SPEC.md`](SPEC.md) to see the active target profile and execution mode.
- **Immutable Raw Artifacts**: Never modify, format, rename, or overwrite files inside `targets/raw/` (enforced by `.claude/settings.json` and `scripts/guard-raw-targets.mjs`). Write extracted/decompiled working files to `targets/extracted/`.
- **Epistemic Honesty**: Separate `observed` facts, `derived` values, `inferred` models, and `unknown` gaps in `evidence/ledger.json`. Never present static decompiler inferences as observed runtime execution.
- **Clean Code & Anti-Slop**: Keep `reconstruction/src/domain/` pure (`domain <- application <- adapters`), use tagged `Result` errors instead of raw string throws, avoid redundant code comments, and follow `.claude/skills/anti-slop-ui/SKILL.md` for all UI/HTML/CSS/SVG output.


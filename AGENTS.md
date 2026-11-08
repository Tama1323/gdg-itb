# Workspace Guidelines (`AGENTS.md`)

Read [`CLAUDE.md`](CLAUDE.md), [`SKILL_SUMMARY.md`](SKILL_SUMMARY.md), [`TASKS.md`](TASKS.md), and [`SKILL.md`](SKILL.md) for the active reverse-engineering target configuration, zero-token-waste skill routing, and step-by-step execution rules.

## Quick Rules
1. **Zero-Waste Skill Router**: Match every user prompt against [`SKILL_SUMMARY.md`](SKILL_SUMMARY.md) first; load only the 1–2 matched `SKILL.md` files needed for the active step.
2. **Step-by-Step Execution (`TASKS.md`)**: Never execute multi-part requests all at once. Break work into **Tasks -> Subtasks -> Verification Gates** in [`TASKS.md`](TASKS.md) and execute incrementally step by step.
3. **CLI-Grade Conciseness & Discipline**: Keep responses under 4 lines without preamble/postamble unless detail is asked; return **absolute file paths**; batch independent tool calls in parallel; verify library/flag existence before use; never `git commit`/`push` unless explicitly asked; refuse malware/malicious tasks (see [`.claude/rules/execution-and-token-discipline.md`](.claude/rules/execution-and-token-discipline.md)).
4. **Windows Shell**: Invoke `npm.cmd` / `npx.cmd` / `node` instead of `.ps1` shims (`npm`, `npx`) in PowerShell.
5. **Target Immutability**: Keep `targets/raw/` strictly read-only; materialize archives or decompiled outputs under `targets/extracted/` and Evidence bundles under `evidence/bundles/`.
6. **Provenance**: Record every finding in `evidence/ledger.json` as `observed`, `derived`, `inferred`, or `unknown` with its `ev_...` ID or byte/line location.
7. **Clean Architecture**: Dependencies in `reconstruction/src/` point strictly inward (`adapters` & `ui` -> `application` -> `domain`).
8. **Anti-Slop Visuals**: Any UI, dashboard, SVG figure, or HTML report must follow `.claude/skills/anti-slop-ui/SKILL.md` and pass `node scripts/verify-workspace.mjs` (exit code `0`).


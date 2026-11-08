# Workspace Guidelines (`AGENTS.md`)

Read [`CLAUDE.md`](CLAUDE.md) and [`SKILL.md`](SKILL.md) for the active reverse-engineering target configuration, verification commands, and modular skill routing.

## Quick Rules
1. **Windows Shell**: Invoke `npm.cmd` / `npx.cmd` / `node` instead of `.ps1` shims (`npm`, `npx`) in PowerShell.
2. **Target Immutability**: Keep `targets/raw/` strictly read-only; materialize archives or decompiled outputs under `targets/extracted/` and Evidence bundles under `evidence/bundles/`.
3. **Provenance**: Record every finding in `evidence/ledger.json` as `observed`, `derived`, `inferred`, or `unknown` with its `ev_...` ID or byte/line location.
4. **Clean Architecture**: Dependencies in `reconstruction/src/` point strictly inward (`adapters` & `ui` -> `application` -> `domain`).
5. **Anti-Slop Visuals**: Any UI, dashboard, SVG figure, or HTML report must follow `.claude/skills/anti-slop-ui/SKILL.md` and pass `node scripts/verify-workspace.mjs` (exit code `0`).


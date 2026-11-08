# REA Connection, Timeout & Transport Recovery

Consult this guide only when an observed blocker occurs (missing MCP tools, transport size refusal, deadline timeout, or unavailable provider).

## 1. Windows Host & Node.js Environment Gotchas

- **PowerShell `.ps1` Execution Policy**: On Windows hosts where PowerShell scripts are restricted, `npm` and `npx` resolve to `.ps1` shims and fail with `PSSecurityException`. Invoke `npm.cmd`, `npx.cmd`, or `node` directly.
- **Node.js Version Floor**: Upstream `rea-agents` targets Node `>=22.23.4`, `>=24.22.1`, or `>=26.12.1`. Native SQLite inspection (`inspect_sqlite_database`) works on Node `24.15+` (including `24.19.x`). If `npm` warns on engine mismatch during `npx.cmd`, check `rea --version` or pass `--engine-strict=false` if needed.
- **Setup vs Plugin Ownership**:
  - If REA was installed as a Claude Code / Codex plugin (`claude plugin list`), `rea doctor` will report setup-owned registration as `missing`. Do **not** run `rea setup` on top of an active plugin (that registers a duplicate server); reconnect/restart the client instead.
  - For standalone setup diagnostics:
    ```powershell
    npx.cmd -y rea-agents@latest doctor --json
    npx.cmd -y rea-agents@latest setup --client claude_code --dry-run --json
    ```
    Always show planned paths and backups and obtain user approval before running `setup` without `--dry-run`.

## 2. Oversized Output (`resource_constraint` / Transport Truncation)

- **MCP `resource_constraint` (`details.resource: "transport"`)**: The analysis succeeded and is already stored in memory! Do **not** rerun the producer. Read `details.reported_limits.evidence_reference` (or query `get_evidence_bundle` with `detail: "summary"`) and pass that ID to `inspect_analysis_view` for smaller pages, or write it to disk with `export_evidence_bundle`.
- **Client-side text truncation**: If the MCP host truncates a large JSON reply mid-string without an error, treat the preview as incomplete display text. Use `parent_evidence_id` with `inspect_analysis_view` rather than regex-parsing broken JSON.

## 3. Client Deadline vs Server (`provider_timeout`) Deadline

| Symptom | Root Cause | Remedy |
| :--- | :--- | :--- |
| `timed out awaiting tools/call` (no REA JSON payload) | Client MCP tool timeout expired while REA may still be working. | Do **not** immediately fire the exact same call. Check `binary_session` or run long imports (like cold Ghidra analysis) through the CLI so MCP framing deadlines do not kill it. |
| REA structured error `provider_timeout` naming `ghidra.startup_timeout_ms` | Ghidra cold import + auto-analysis exceeded the 330s default. | Call `update_analysis_settings` with `{"changes":[{"setting":"ghidra.startup_timeout_ms","action":"set","value":1200000}]}` (after cleanup settles), or run via CLI with `REA_GHIDRA_STARTUP_TIMEOUT_MS=1800000`. |
| REA structured error naming `asar.max_header_bytes` | Electron `.asar` header exceeds 16 MiB default (up to 256 MiB allowed). | Call `update_analysis_settings` to raise `asar.max_header_bytes`, then retry `analyze_javascript_application`. |
| JS `analysis_timeout_ms` or `max_heap_mb` limit | Huge bundled JS file hit per-source semantic budget (default 300s / 1024 MiB). | Pass explicit `source_paths` to analyze only relevant files, or inspect `error.details.partial_observation` in `inspect_analysis_view`—completed static facts are retained! |
| `cleanup_incomplete` | Prior debugger/provider child has not confirmed exit. | Retry the exact cleanup owner (`close_binary`, `close_gdb_session`, `close_frida_session`) before starting new work on that resource. |

## 4. Portable CLI Evidence Pipeline (Zero-MCP Fallback)

When working purely via CLI (or inside CI/scripts), save full Evidence once to `evidence/bundles/` and project lightweight views from disk:

```powershell
# 1. Produce full Evidence once onto disk (keeps 100+ MB JSON out of LLM context)
npx.cmd -y rea-agents@latest analyze-javascript-application "D:/Lomba/itb/targets/raw/app.asar" --json > d:/Lomba/itb/evidence/bundles/app.evidence.json

# 2. Project a compact ~10 KB summary view from the authenticated file
node -e "console.log(JSON.stringify({source:{kind:'evidence-file',path:'d:/Lomba/itb/evidence/bundles/app.evidence.json'},view:{kind:'summary'}}))" | npx.cmd -y rea-agents@latest inspect-analysis-view -
```


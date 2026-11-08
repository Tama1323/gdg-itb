---
name: rea-triage-and-evidence
description: >-
  Route reverse-engineering targets, manage REA (Reverse Engineer Anything) MCP/CLI connections,
  page large Evidence records summary-first without exhausting context, and maintain a strict
  Observation-vs-Inference-vs-Unknown ledger. Make sure to use this skill at the start of any
  reverse-engineering investigation, binary/package/capture triage, version diffing, or whenever
  REA MCP tools or the `rea` / `rea-agents` CLI are invoked, unavailable, or timing out.
---

# REA Triage & Evidence Discipline

Use REA (`morluto/rea` / `rea-agents`) whenever a technical claim depends on a shipped binary, compiled bundle, mobile package, network capture, or runtime behavior not established by local source code. If complete original source code is already in the workspace, use normal repository tools instead of launching reverse-engineering providers.

## 1. Epistemic Contract (Why Provenance Matters)

Reverse engineering fails silently when plausible guesses get mixed with verified facts. Every finding recorded in `evidence/ledger.json` or reported to the user belongs to one of four explicit categories:

1. **Observed (`observed`)**: Bytes, headers, AST nodes, imports, or runtime events directly read from an artifact with a pinned SHA-256 digest and REA `evidence_id` (`ev_...`) or byte/line range.
2. **Derived (`derived`)**: Deterministic transformations of observed facts (e.g., SHA-256 hashes, file-offset-to-RVA mappings from verified section headers, decoded UTF-8 strings).
3. **Inferred (`inferred`)**: Decompiler pseudocode types, matched IPC channel pairs, heuristic route patterns, or API path templates. Label inferences explicitly so downstream reconstruction tests verify them rather than trusting them blindly.
4. **Unknown (`unknown`)**: Unexamined modules, dynamic dispatch targets, stripped symbols, or runtime Enforcement not proven by static flags. Track open gaps with `record_unknown` (MCP) or in `evidence/ledger.json` instead of treating absence of evidence as evidence of absence.

## 2. Classify & Route the Target First

Before opening a heavy disassembler session, identify the exact artifact family and pick the lightest target-specific REA tool:

- **Unknown desktop installation folder**: `inspect_desktop_application` (summary-first; identifies Electron, .NET, Go, Rust, Unity, Qt, or native candidates without executing anything).
- **Archive / Container (`.zip`, `.apk`, `.ipa`, `.msix`, `.dmg`, PyInstaller `.exe`, Bun `--compile`)**: `open_binary` -> `inspect_artifact` (`detail: "summary"`). Note: in PyInstaller or Bun standalone binaries, the embedded archive/module graph is the real application layer—do not waste time decompiling the native bootloader prefix.
- **JavaScript / Electron (`.asar` or extracted app tree)**: `analyze_javascript_application` (`detail: "summary"`), then hand off to `rea-web-js-electron`.
- **Native Binary (`PE`, `ELF`, `Mach-O`)**: Start with target-free header/import/hardening inspectors (`inspect_pe_imports`, `inspect_binary_hardening`, `inspect_native_exports`, `inspect_go_binary`, `inspect_rust_binary`) before opening a deep provider (`open_binary` with Ghidra/Hopper/IDA/Kuna) via `rea-native-binaries`.
- **Android APK / Apple Bundle / Live Runtime**: Route to `rea-mobile-and-runtime`.
- **Saved Network / DB / Signal Captures (`.har`, `.saz`, `.pcap`, `.sqlite`)**: Route to `rea-web-js-electron` (`inspect_web_network_capture`, `inspect_pcap_capture`, `inspect_sqlite_database`).

For the full 30+ artifact routing table with exact MCP tool names and CLI equivalents, read [references/target-routing-matrix.md](references/target-routing-matrix.md).

## 3. Work Summary-First to Protect Context

Real-world application graphs and decompiler dossiers easily exceed hundreds of megabytes. Fetching full inline payloads wastes context tokens and triggers transport truncation:

1. **Request summaries on first contact**: Pass `"detail": "summary"` to `analyze_javascript_application`, `inspect_artifact`, `inspect_binary_layout`, `procedure_pseudo_code`, `batch_decompile`, `inspect_macho`, or `inspect_wasm_artifact`. (Note: over MCP, `analyze_function` is summary-first automatically.)
2. **Preserve `parent_evidence_id`**: Summary responses carry their own view `evidence_id` plus `normalized_result.parent_evidence_id`. Always pass `parent_evidence_id` when paging facets or comparing functions/artifacts—the summary's own ID only names the summary view.
3. **Page surgical slices via `inspect_analysis_view`**: Pass `{"kind": "retained-evidence", "evidence_id": "ev_..."}` as `source` and request only the specific `collection`, `fields`, and `offset`/`limit` needed to answer the current hypothesis.
4. **Never confuse page exhaustion with full coverage**: `coverage.exhausted: true` on a filtered view only means no more retained rows matched that filter; check `source_coverage` and `limitations` before claiming a symbol or route does not exist.

## 4. Connection & CLI Fallback Protocol

Installing skills does not register the REA MCP server by itself:

- **When REA MCP tools are already connected**: Proceed directly to target routing. Skip `rea doctor` or `rea setup` unless an operation actually fails.
- **When MCP tools are absent or blocked**: Use the CLI fallback immediately if authorized, because CLI commands emit the exact same authenticated Evidence JSON:
  ```powershell
  # On Windows PowerShell (use npx.cmd when .ps1 execution policy is restricted):
  npx.cmd -y rea-agents@latest analyze-javascript-application "D:/path/to/target" --json > evidence/bundles/app-evidence.json
  ```
- **Redirect large CLI outputs to disk**: Never dump raw `rea ... --json` for a large app directly into stdout context; redirect to `evidence/bundles/<name>.json` and project views with `rea inspect-analysis-view`.
- **When hitting timeouts, `resource_constraint`, or `provider_unavailable`**: Read [references/recovery-and-deadlines.md](references/recovery-and-deadlines.md) before retrying. Never repeat an identical timed-out call without adjusting the specific deadline or scope.

## 5. Staged Investigation Loop

For multi-feature reverse-engineering tasks, keep work structured and auditable:

1. **Pin target identity**: Hash raw artifacts into `re.config.json` and `evidence/ledger.json` (`node scripts/init-target.mjs`) without touching `targets/raw/`.
2. **Decompose into concrete questions**: Write each behavioral question in `SPEC.md` along with the evidence type required to close it (static header, AST/call-graph, or runtime capture).
3. **Trace entry-to-sink**: Follow one feature from UI/CLI/API entry -> IPC/dispatch -> core algorithm -> persistence/network output, recording `ev_...` citations as you go.
4. **Close & checkpoint**: Release deep native engines with `close_binary` when done, export portable Evidence bundles (`export_evidence_bundle` or `reset_investigation` with `save_path`) into `evidence/bundles/`, and run `node scripts/verify-workspace.mjs`.


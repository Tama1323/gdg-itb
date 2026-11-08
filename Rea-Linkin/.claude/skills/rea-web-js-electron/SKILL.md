---
name: rea-web-js-electron
description: >-
  Reverse engineer websites, SPAs, bundled/minified JavaScript, Electron apps (.asar, preload, IPC,
  fuses), network captures (.har, .saz, mitmproxy, qlog, .pcap), SQLite snapshots, and build
  replayable AgentEnv bundles with REA. Make sure to use this skill whenever inspecting web apps,
  tracing Electron main/renderer IPC bridges, recovering minified JS bundles, analyzing API traffic
  from HAR/PCAP captures, or exporting web agent environments.
---

# REA Web, JavaScript, Electron & Network Captures

Use this skill to inspect JavaScript/Electron applications, web bundles, saved network/database captures, and AgentEnv environments without drowning context in minified ASTs.

## 1. Static JavaScript & Electron `.asar` Workflow

1. **Check Electron Fuses first (when runtime attach is considered)**: Run `inspect_electron_fuses` on the packaged Electron binary. If `EnableNodeCliInspectArguments` is disabled, `--inspect` will be ignored by the app.
2. **Recover Minified Bundles (Optional, Linux x64)**: When dealing with heavily bundled/minified web chunks and Wakaru is installed, run `recover_javascript_sources` (with `additional_paths` for shared chunks) and analyze the returned `analysis_input` directory. Never execute untrusted bundles.
3. **Analyze Summary-First**:
   - Call `analyze_javascript_application` on the `.asar` or extracted app folder with `"detail": "summary"`.
   - If you already know the entry files (e.g., `["package.json", "dist/main.js", "dist/preload.js"]`), pass `source_paths` to skip parsing thousands of `node_modules` files (never pass `source_paths: []`, which is invalid).
   - If `.asar` admission refuses an oversized header (`>16 MiB`), raise `asar.max_header_bytes` via `update_analysis_settings` (up to `256 MiB`) and retry.
4. **Drill Down by `node_id`, Not Raw Path**:
   - One file path can have multiple graph roles (asset, bundled chunk, source module). Page `modules` via `inspect_analysis_view` using `normalized_result.parent_evidence_id`, pick the exact `jag_node_...` ID, and fetch that single module's `item` view.
5. **Trace Features Without Graph Explosion**:
   - Call `trace_application_feature` with a specific seed (IPC channel literal, route, API string, or `node_id`).
   - Prefer `direction: "incoming"` or `"outgoing"` over `"both"` (bidirectional traversal follows containment edges into unrelated sibling modules), and request `view: {"kind": "feature-trace", "collection": "paths"}` first.
   - **IPC Epistemic Rule**: `BrowserWindow`, `contextBridge`, and `ipcMain.handle`/`ipcRenderer.invoke` sites are static syntax observations. Only a **unique exact string literal** channel match justifies an inferred main-renderer pairing; dynamic channel names stay `unknown`.

## 2. Web Bundles, Routes & Saved Network Captures (`.har`, `.saz`, `.pcap`)

- **Static Route & Endpoint Discovery**: On captured web scripts, call `analyze_web_bundle` with `detail: "summary"` and `view: {kind: "javascript-routes", collection: "routes"}` or `view: {kind: "web-bundle", collection: "endpoints"}`. Remember: static URL strings are *inferred candidates*, not proof of live reachability.
- **Passive SPA Capture Origin Trap**: Passive browser capture defaults strictly to the page's own origin, whereas SPAs usually call APIs on a separate subdomain (`api.example.com`). Extract API origins from loaded JS bundles first, then pass **both** the page origin and API origins in `allowed_origins` (which replaces the default scope), and inspect `completeness.excluded` before claiming an API wasn't called!
- **HAR / Fiddler `.saz` / `qlog` Inspection**:
  1. Run `inspect_web_network_capture` (`detail: "summary"`, `format: "saz"` for Fiddler).
  2. Project structured REST endpoints using `inspect_analysis_view` with `view: {kind: "api-surface", include_query_parameter_names: true}`.
  3. Decode selected gRPC/Protobuf payloads via `view: {kind: "protobuf", collection: "fields"}`.
- **SQLite & PCAP Snapshots**:
  - `inspect_sqlite_database`: Inspect a quiescent copy (preserving sibling `-wal` SHA-256). Read compact schema first, then sample targeted `columns` and `row_limit`.
  - `inspect_pcap_capture`: Summarize endpoints, DNS, TLS SNI, and HTTP on saved `.pcap`/`.pcapng` files (requires Wireshark 4.x `tshark` + `capinfos`).

## 3. Building Replayable Web Agent Environments (`AgentEnv`)

When asked to turn a live disposable web app or `.har` into an MCP environment (`agent-env`):
- For an existing `.har`: Run `rea environment-build <capture.har> <out_dir>` (or `inspect_web_network_capture` -> `environment-coverage` -> `export_environment_bundle`).
- For a live disposable app: Map locators with `inspect_web_page`, record one structured `capture_browser_scenario` (declaring passwords via `secrets` env vars—never ask for passwords in chat, reading lists twice before writes, reading each created/updated object back immediately after its mutation, and spacing creates by `1100ms`), verify served vs withheld writes via `environment-coverage`, and export with `export_environment_bundle`.

For exact JSON payloads for module paging, export shape diffing, HAR `api-surface` views, and AgentEnv recording rules, read [references/js-graph-and-captures.md](references/js-graph-and-captures.md).


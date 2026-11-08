# Mobile Prerequisites & Runtime Cleanup Ownership

## 1. Headless JADX Setup & Timeout Tuning

- **Prerequisites**: Full JDK 17+ (including `jdk.compiler`; on Windows `JAVA_HOME` points to the JDK root containing `bin\java.exe`) and headless JADX MCP JAR (`0.7.1`) configured via `REA_JADX_MCP_JAR`.
- **Diagnostics**: Run `npx.cmd -y rea-agents@latest doctor --provider jadx --json` if Android tools report `provider_unavailable`.
- **Large APK Timeouts**: Default per-operation JADX deadline is `120000` ms. On obfuscated multi-DEX APKs, update `jadx.operation_timeout_ms` via `update_analysis_settings` (and set `REA_JADX_HEAP_MIB` at server launch if JVM heap is tight).

## 2. Runtime Lifecycle & Cleanup Invariants

| Runtime Workflow | Host Support | Side-Effect & Cleanup Rule |
| :--- | :--- | :--- |
| `observe_web_session` / `inspect_web_page` | Any host with Chrome/Chromium CDP | Passive: never clicks, evaluates JS, or replays requests. Redacts auth headers & storage values. |
| `capture_browser_scenario` | Any host with Chrome/Chromium | Active: executes declared UI/API steps. Check `browser.cleanup` on completion; only run writes against disposable/seeded targets. |
| `observe_native_calls` | macOS + LLDB | Launches a new owned process with explicit breakpoints (`runtime_name` like `main`, not `_main`) and `duration_ms`/`max_events`. |
| `start_frida_session` | Host with Frida bindings + device | Active memory/code injection. `close_frida_session` unloads scripts and detaches; verify cleanup before starting another session. |
| `start_gdb_session` / `start_rizin_debug_session` | Linux (`/proc` FD verification) | Unrestricted console. Retires active static `open_binary` session; requires verified `inferior_tty` to detach live inferiors safely. |
| `capture_process_scenario` | Linux / macOS (native PTY) | Runs command with user permissions; `compare_process_captures` works cross-platform (including Windows) on saved capture JSONs. |

## 3. Static-to-Runtime Correlation (`correlate_static_and_runtime`)

- Supply compatible static diff Evidence (`compare_functions` / `compare_application_versions`) alongside `compare_process_captures` Evidence with explicit dimension mappings.
- Treat co-occurring static and runtime changes as **corroborated hypotheses**, not automatic proof of causality, and record truncated trace windows as explicit limitations.


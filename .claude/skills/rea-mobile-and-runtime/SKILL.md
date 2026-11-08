---
name: rea-mobile-and-runtime
description: >-
  Reverse engineer Android APKs (JADX decompilation, R8/ProGuard mapping, JNI native bindings,
  v1-v3.1 signatures, Flutter), Apple bundles (.app, .ipa, Mach-O, dylib @rpath, .ips crash logs),
  and perform controlled runtime observation (CDP browser/Electron scenarios, Frida hooks, LLDB,
  GDB/Rizin debuggers, process capture) with REA. Use for mobile reverse engineering or whenever
  static analysis leaves dynamic runtime questions open.
---

# REA Mobile Artifacts & Controlled Runtime Observation

Use this skill for Android/Apple package reverse engineering and for corroborating static hypotheses with bounded runtime observations.

## 1. Android APK, JNI & Signature Workflows

Android tools in REA take explicit APK paths directly—do **not** call `open_binary` before `inspect_android_*` (only use `open_binary` + `inspect_artifact` when you want raw ZIP member inventories):

1. **Signing & Posture (Zero External Engine)**: Run `inspect_apk_signature` on the `.apk`/`.aab`. It statically inspects v1 PKCS#7 and v2/v3/v3.1 APK Signing Blocks, SHA-256 certificate fingerprints, v3 key rotation lineage, and content digest self-consistency (note: digest match proves self-consistency, not cryptographic CA trust).
2. **Manifest & Code Decompilation (Headless JADX + JDK 17+)**:
   - `inspect_android_package`: Package identity, exported activities/services/receivers/permissions, and coverage.
   - `search_android_classes` -> `inspect_android_class` -> `inspect_android_method` (choose explicit `overload_index` from the class inventory when methods are overloaded rather than guessing).
   - **ProGuard / R8 Deobfuscation**: When a release `mapping.txt` is available, pass `mapping_path` with `detail: "summary"`. Keep selecting classes/methods by their **observed DEX names**; read the `mapping` status (`mapped`, `ambiguous`, `unmapped`) in the response.
   - **Incoming Cross-References**: `trace_android_references` recovers static call sites; reflection and dynamic `DexClassLoader` targets stay `unknown`.
3. **JNI Bridge Linking (DEX <-> Native `.so`)**:
   - Run `inspect_android_jni_bindings` (`detail: "summary"`), then page `declarations`, `libraries`, or `candidates` via `inspect_analysis_view` (`kind: "android-jni"`). This links Java `native` declarations to exported `Java_*` symbols and `RegisterNatives` candidates directly from DEX + ELF bytes without launching an emulator, then hands off candidate `.so` offsets to `rea-native-binaries`.

## 2. Apple Bundles (`.app`, `.ipa`, `.dmg`) & Crash Reports

- **Bundle Resources (No Deep Disassembler Needed)**: Call `open_bundle_resources` -> `inspect_plist`, `decode_interface_builder`, `inspect_asset_catalog`, or `inspect_keyed_archive`. Release with `close_binary`.
- **Bundle Topology & Dynamic Linker Paths**: Pass `inspect_artifact` Evidence to `project_apple_application_graph` (identifies extensions, XPC services, frameworks, privileged helpers), and use `trace_dylib_resolution` after `open_binary` to resolve `@rpath`, `@loader_path`, and `@executable_path` targets.
- **Large Mach-O Frameworks & `.ips` Crashes**: Page `inspect_macho` (`detail: "summary"` -> `kind: "macho"`, facets `exports`, `imports`, `load_commands`) and decode `.ips` crash reports (`bug_type: "309"`) via `inspect_apple_ips`.

## 3. Controlled Runtime Observation (Static First, Runtime Only When Needed)

Static analysis never proves execution, and runtime execution carries real side effects (mutating files, touching networks, or changing app state). Before any runtime probe, state the **target, input, expected signal, and stopping bound** (`duration_ms` / `max_events` / `timeout_ms`):

- **User-Driven vs Agent-Driven Browser/Electron (CDP)**:
  - *Passive observation* (user clicks): `list_browser_targets` / `list_electron_targets` -> `inspect_web_page` or `observe_web_session` (omits raw auth headers/cookies automatically).
  - *Scripted scenario* (agent clicks): `capture_browser_scenario` with explicit step `timeout_ms` on every step so missing selectors never hang the session. Note: `connect` mode navigates the tab to `start_url` (clearing unsaved form state); `launch` mode uses an isolated temporary profile.
  - *Static + Runtime Join*: Pass static JS Evidence + passive CDP Evidence to `reconcile_javascript_runtime` (match by captured-source SHA-256 digest).
- **Native Instrumentation & Debuggers**:
  - **Frida**: `start_frida_session` -> `load_frida_script` -> `close_frida_session` (detaches cleanly without killing an attached PID).
  - **Linux GDB / Rizin**: Require an explicit durable `inferior_tty` (`/dev/pts/N`) and retire any active `open_binary` static session—always close Ghidra (`close_binary`) *before* starting unrestricted debugger commands.

For host prerequisites, JADX timeout recovery, and debugger cleanup ownership rules, read [references/mobile-and-dynamic-safety.md](references/mobile-and-dynamic-safety.md).


# REA Target Routing Matrix (MCP & CLI)

Use this lookup table to select the exact first REA operation for any supplied artifact.

## Table of Contents
1. [Packages, Desktop Apps & Containers](#1-packages-desktop-apps--containers)
2. [Native Executables & Compiled Metadata](#2-native-executables--compiled-metadata)
3. [Web, JavaScript, Electron & Network](#3-web-javascript-electron--network)
4. [Mobile, Managed .NET, VM & Specialized Formats](#4-mobile-managed-net-vm--specialized-formats)

---

## 1. Packages, Desktop Apps & Containers

| Target Artifact | First MCP Tool | CLI Command Equivalent | Key Notes |
| :--- | :--- | :--- | :--- |
| Unknown desktop app folder | `inspect_desktop_application` | `rea inspect-desktop-application <DIR> --detail summary --evidence_output <BUNDLE>` | Built-in static header/marker scan; identifies runtime candidates and next probes. |
| `.zip`, `.apk`, `.ipa`, `.msix`, `.dmg` | `open_binary` -> `inspect_artifact` | `rea inspect-artifact <PATH> --json` | Start with `detail: "summary"` for large archives; page `occurrences` via `inspect_analysis_view`. |
| PyInstaller executable | `open_binary` -> `inspect_artifact` | `rea inspect-artifact <PATH> --json` | CArchive is the real Python app layer; native prefix is just the bootloader. |
| Bun `--compile` binary | `open_binary` -> `inspect_artifact` | `rea inspect-artifact <PATH> --json` | Extract embedded Bun module graph and analyze as JavaScript. |
| Materialize archive members | `extract_artifact` (after `open_binary`) | `rea extract-artifact <PATH> --json` | Writes regular files to an owned temp directory (`targets/extracted/` copy if needed). |
| Godot `.pck` archive | `open_binary` -> `inspect_artifact` | `rea inspect-artifact <PATH> --json` | Formats v2, v3, v4 supported statically without Godot installed. |

---

## 2. Native Executables & Compiled Metadata

| Target Artifact | First MCP Tool | CLI Command Equivalent | Key Notes |
| :--- | :--- | :--- | :--- |
| ELF / PE / Mach-O hardening | `inspect_binary_hardening` | `rea inspect-binary-hardening <PATH> --json` | Target-free PIE/ASLR, NX, RELRO, CFG, stack-protector & signature presence. |
| PE imports & delay-load | `inspect_pe_imports` | `rea inspect-pe-imports <PATH> --json` | Target-free DLL names, ordinals, ILT/IAT RVAs, and imphash. |
| PE Authenticode certs | `inspect_pe_certificates` | `rea inspect-pe-certificates <PATH> --json` | Target-free WIN_CERTIFICATE & PKCS#7 X.509 signer fields (presence, not trust). |
| PE TLS & Load Config | `inspect_pe_load_config` | `rea inspect-pe-load-config <PATH> --json` | Target-free pre-entrypoint TLS callback VAs, CFG, SafeSEH, security cookie. |
| PE / ELF exports | `inspect_native_exports` | `rea inspect-native-exports <PATH> --detail summary --evidence_output <BUNDLE>` | Target-free portable export table inspection. |
| PE resources & icons | `inspect_pe_resources` | `rea inspect-pe-resources <PATH> --json` | Target-free resource tree, manifest XML, version info, icon digests. |
| ELF note tables | `inspect_elf_notes` | `rea inspect-elf-notes <PATH> --json` | Target-free GNU build-id, ABI-tag, and PT_NOTE/SHT_NOTE owners. |
| Linux `.ko` kernel module | `inspect_kernel_module` | `rea inspect-kernel-module <PATH> --json` | Target-free `.modinfo`, `__versions` CRCs, PKCS#7 trailer. Decompress `.xz`/`.zst` first. |
| Go binary (`ELF`/`PE`/`Mach-O`) | `inspect_go_binary` | `rea inspect-go-binary <PATH> --json` | Target-free Go compiler version, embedded module graph, replacements, build flags. |
| Rust binary (`cargo-auditable`) | `inspect_rust_binary` | `rea inspect-rust-binary <PATH> --json` | Target-free `.dep-v0` crate inventory and dependency edges. |
| Native code decompilation | `open_binary` -> `analyze_function` | `rea decompile <PATH> --provider ghidra --json` | Requires Ghidra, Hopper, IDA, or Kuna. Close with `close_binary` when done. |
| Quick native disassembly | `inspect_with_objdump` / `execute_rizin_command` | `rea inspect-with-objdump <PATH> disassemble --symbol <SYM>` | Caller-supplied `objdump` or `rizin`; great for fast symbol checks without DB import. |

---

## 3. Web, JavaScript, Electron & Network

| Target Artifact | First MCP Tool | CLI Command Equivalent | Key Notes |
| :--- | :--- | :--- | :--- |
| Electron `.asar` or JS app tree | `analyze_javascript_application` | `rea analyze-javascript-application <PATH> --json` | Pass `detail: "summary"` or narrow with `source_paths` (`["package.json","main.js"]`). |
| Electron security fuses | `inspect_electron_fuses` | `rea inspect-electron-fuses <PATH> --json` | Check `EnableNodeCliInspectArguments` before attempting runtime `--inspect`. |
| Minified/bundled JS recovery | `recover_javascript_sources` | `rea recover-javascript-sources <PATH> --json` | Uses caller-supplied Wakaru on Linux x64; preserves byte-range provenance. |
| Captured web JS bundles | `analyze_web_bundle` | `rea analyze-web-bundle <PATH> --json` | Use `view: {kind: "web-bundle", collection: "endpoints"}` or `javascript-routes`. |
| Saved `.har` / `.saz` / `qlog` | `inspect_web_network_capture` | `rea inspect-web-network-capture <PATH> --json` | Project REST endpoints via `inspect_analysis_view` (`kind: "api-surface"`). |
| Live user browser (CDP) | `list_browser_targets` -> `inspect_web_page` | `rea inspect-web-page ...` | Passive inspection or `capture_browser_scenario` for scripted steps & AgentEnv. |
| `.pcap` / `.pcapng` capture | `inspect_pcap_capture` / `inspect_packet_capture` | `rea inspect-pcap-capture <PATH> --json` | Requires Wireshark 4.x `tshark` + `capinfos`. Reads saved files; no live sniffing. |
| SQLite `.db` / `.sqlite` | `inspect_sqlite_database` | `rea inspect-sqlite-database <PATH> --json` | Works natively on Node >=24.15 / 26+. Preserves sibling `-wal` digest. |

---

## 4. Mobile, Managed .NET, VM & Specialized Formats

| Target Artifact | First MCP Tool | CLI Command Equivalent | Key Notes |
| :--- | :--- | :--- | :--- |
| Android `.apk` code/classes | `inspect_android_package` | `rea inspect-android-package <APK> --json` | Requires Java 17+ & headless JADX MCP JAR (`REA_JADX_MCP_JAR`). |
| Android `.apk` signing v1–v3.1 | `inspect_apk_signature` | `rea inspect-apk-signature <APK> --json` | Target-free static PKCS#7 / APK Signing Block certificate & rotation check. |
| Android JNI native links | `inspect_android_jni_bindings` | `rea inspect-android-jni-bindings <APK> --json` | Links `native` DEX declarations to `.so` exports/RegisterNatives candidates without JADX. |
| Apple `.app` / `.ipa` resources | `open_bundle_resources` -> `inspect_plist` | `rea inspect-plist <APP_PATH> --json` | Also supports `project_apple_application_graph`, `inspect_asset_catalog`. |
| Apple `.ips` crash report | `inspect_apple_ips` | `rea inspect-apple-ips <PATH> --json` | Target-free crash threads, registers, `usedImages` UUIDs (`bug_type: "309"`). |
| Managed `.NET` DLL/EXE | `inspect_managed_artifact` | `rea inspect-managed-artifact <PATH> --json` | Execution-free CIL metadata; follow up with `inspect_managed_members`. |
| Unity `global-metadata.dat` | `inspect_il2cpp_metadata` | `rea inspect-il2cpp-metadata <PATH> --json` | Static decode of IL2CPP v24/27/29/31/39; optional `binary_path` for `GameAssembly`. |
| WebAssembly `.wasm` | `inspect_wasm_artifact` | `rea inspect-wasm-artifact <PATH> --json` | Caller-supplied WABT 1.0.42 (`REA_WABT_BIN_DIRECTORY`); summary + WAT paging. |
| EVM bytecode (`.bin` / hex) | `inspect_evm_interface` | `rea inspect-evm-interface <PATH> --json` | Offline selector dispatch & mutability inference (Linux x64). |
| CPython `.pyc` (3.7–3.13) | `inspect_python_pyc` | `rea inspect-python-pyc <PATH> --json` | Target-free header magic, PEP 552 hash, marshal code-object tree. |
| Erlang `.beam` | `inspect_erlang_beam` | `rea inspect-erlang-beam <PATH> --json` | Target-free IFF chunks, atoms, exports, imports, lambdas. |
| AI Model (`.gguf` / `.safetensors`) | `inspect_model_artifact` | `rea inspect-model-artifact <PATH> --json` | Header-only tensor & metadata inspection (`hash: "full"` optional). |
| CUDA / HIP GPU fatbin/cubin | `inspect_gpu_code_objects` | `rea inspect-gpu-code-objects <PATH> --json` | Target-free kernel parameters, arch targets, and embedded PTX text. |
| Firmware image / ROM | `inspect_firmware_regions` / `inspect_byte_entropy` | `rea inspect-byte-entropy <PATH> --json` | Entropy scan is built-in; region/extraction uses Binwalk/Unblob on Linux. |


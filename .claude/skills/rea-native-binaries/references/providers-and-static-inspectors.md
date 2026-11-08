# Providers, Managed .NET, VM Bytecode & Firmware Reference

## Table of Contents
1. [Ghidra, Rizin & Raw-Binary Nuances](#1-ghidra-rizin--raw-binary-nuances)
2. [Managed .NET, NativeAOT & Unity IL2CPP](#2-managed-net-nativeaot--unity-il2cpp)
3. [WASM, EVM, Python/BEAM & AI Models](#3-wasm-evm-pythonbeam--ai-models)
4. [Cross-Version Function Matching](#4-cross-version-function-matching)

---

## 1. Ghidra, Rizin & Raw-Binary Nuances

- **Persisting Ghidra Edits Across Sessions**: Default Ghidra sessions are ephemeral. If renaming/typing must persist across agent restarts, launch REA with `REA_GHIDRA_CHECKPOINT_DIR` set to a private absolute directory (`targets/extracted/ghidra-checkpoints`). Check `binary_session` `shared_limitations` to confirm checkpoint mode is active; `close_binary` commits metadata edits.
- **Reusing an Existing `.gpr` Project**: Set `REA_GHIDRA_PROJECT_PATH` (and optional `REA_GHIDRA_PROGRAM_NAME`) before starting REA. REA opens a fingerprint-verified read-only copy (`-noanalysis -readOnly`).
- **Headerless / Firmware Raw Binaries**:
  - In Ghidra: `open_binary` with `format: "raw-binary"`, `architecture` (`x86`, `x86_64`, `arm`, `arm64`, `6502`, `m68k`), and hex `entry_point`.
  - In Rizin (`execute_rizin_command` / `rea execute-rizin-command`): Always pass `base_address` (even `"0x0"`) alongside `asm_arch` and `asm_bits`. REA translates `base_address` to `-n -m`, preventing Rizin's AVR or BIOS auto-loaders from hijacking raw firmware and returning `0xff` reads. For big-endian raw images, prefix the Rizin command with `e cfg.bigendian=true;`.
  - **Container Firmware (`HEX`, `S-Record`, `UF2`, `DfuSe`, `ESP32 0xE9`, `uImage`, `FIT`, `DeviceTree`)**: These have structured headers—inspect them with `inspect_artifact` first rather than treating them as flat `raw-binary` blobs.

## 2. Managed .NET, NativeAOT & Unity IL2CPP

- **Standard Managed `.NET` (`PE/CLI`)**:
  1. `inspect_managed_artifact` (`detail: "summary"`) -> module MVID, target framework, references, resources.
  2. `inspect_managed_members` with `detail: "summary"` and `type_names: ["Namespace.TargetType"]`.
  3. Page `methods`, `fields`, `call_edges`, or `user_strings` via `inspect_analysis_view` (`kind: "managed-members"`). Omit `"body"` in `fields` during discovery to keep payloads tiny; check `unresolved_filter_rows` before claiming a member is absent.
- **`.NET NativeAOT`**: Compiled to native machine code (no CIL bodies). Route through Ghidra native analysis; on x64 PE with .NET 8 RTR 9.1 metadata, REA's built-in snapshot parser also recovers frozen string literals (which `search_strings` misses!).
- **Unity `IL2CPP`**: Run `inspect_il2cpp_metadata` on `global-metadata.dat` (supports v24, 27, 29, 31, 39; pass optional `binary_path` pointing to `GameAssembly.dll` / `libil2cpp.so` for static method addresses). Page `images`, `types`, `methods`, `parameters` (using `method_indices`), and `string_literals` via `inspect_analysis_view`.

## 3. WASM, EVM, Python/BEAM & AI Models

- **WebAssembly (`.wasm`)**: Requires caller-supplied WABT `1.0.42` (`REA_WABT_BIN_DIRECTORY`). Call `inspect_wasm_artifact` with `detail: "summary"`, then page `exports`, `imports`, or `WAT` text via `inspect_analysis_view` (`kind: "wasm"`). Treat WAT as decoded representation, not original C/Rust source.
- **EVM Bytecode**: `inspect_evm_interface` (`raw` or `hex` encoding, `detail: "summary"`). Recovers 4-byte dispatch selectors, byte offsets, and inferred argument/mutability candidates offline without chain RPC calls.
- **Python Packaged Apps**:
  - PyInstaller binaries: `open_binary` -> `inspect_artifact` (`detail: "summary"`) -> `extract_artifact` to materialize `.pyc` entries.
  - `.pyc` files (CPython 3.7–3.13): `inspect_python_pyc` extracts magic, PEP 552 source hash/timestamp, nested marshal code-object names, and bytecode SHA-256 without executing Python.
- **Model Artifacts (`.gguf`, `.safetensors`)**: `inspect_model_artifact` reads architecture keys and tensor shapes/dtypes from headers without loading gigabytes of weights into RAM.

## 4. Cross-Version Function Matching

To find what changed between two binary releases without decompiling every function:
1. Collect `list_procedures` (and optional `list_names` / `read_bytes`) Evidence IDs from both binaries.
2. Call `match_native_functions` with `left_observations` and `right_observations` using `{kind: "retained-evidence", evidence_id: "ev_..."}`.
3. Analyze only the specific changed/candidate function pairs with `analyze_function`, then pass their `parent_evidence_id`s to `compare_functions` and `find_changed_behavior`.


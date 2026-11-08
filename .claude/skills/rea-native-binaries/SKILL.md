---
name: rea-native-binaries
description: >-
  Reverse engineer native executables and libraries (PE, ELF, Mach-O, DOS), Go and Rust binaries,
  Managed .NET assemblies, .NET NativeAOT, Unity IL2CPP metadata, WebAssembly (.wasm), EVM bytecode,
  PyInstaller/.pyc, firmware images, and AI model headers using REA static inspectors and deep
  providers (Ghidra, Hopper, IDA, Kuna, Rizin, objdump). Use whenever decompiling functions,
  inspecting binary headers/imports/hardening, tracing xrefs, or recovering native algorithms.
---

# REA Native, Managed & Low-Level Binary Analysis

Activate this skill after `rea-triage-and-evidence` routes a target to native, managed, VM bytecode, or firmware inspection.

## 1. Cheap Target-Free Static Inspection First

Opening a full Ghidra or IDA database on a large binary takes minutes and gigabytes of RAM. Answer structural questions first with REA's zero-engine target-free inspectors (none of these require `open_binary` or execute the target):

- **Mitigations & Signing**: `inspect_binary_hardening` (PIE/ASLR, NX, RELRO, CFG, stack-protector; reports `unknown` rather than `false` when stripped), `inspect_pe_certificates` (Authenticode PKCS#7 fields—presence, not trust), `inspect_pe_load_config` (pre-`main` TLS callbacks, security cookie, SafeSEH/CFG/XFG).
- **Linkage & Resources**: `inspect_pe_imports` (DLLs, ordinals, ILT/IAT RVAs, `imphash`), `inspect_native_exports` (`detail: "summary"` + `native-exports` view), `inspect_pe_resources`, `inspect_elf_notes` (GNU build-id), `inspect_binary_layout` (offline ELF sections/symbols/relocations via pwntools on Linux).
- **Toolchain Provenance**:
  - **Go**: `inspect_go_binary` recovers Go compiler version, module dependencies, `replace` directives, and build flags directly from ELF/PE/Mach-O.
  - **Rust**: `inspect_rust_binary` decodes embedded `cargo-auditable` `.dep-v0` crate graphs (`detail: "summary"` or `view: {collection: "packages", names: [...]}`).
  - **Packing / Entropy**: `inspect_byte_entropy` locates high-entropy compressed/encrypted regions before attempting decompilation—decompiling an unpacker stub will never yield the inner payload's functions.

## 2. Deep Native Analysis (`open_binary` & Providers)

When you need pseudocode, assembly, basic blocks, callers/callees, or cross-references:

1. **Bind the target**: Call `open_binary` with the immutable path in `targets/raw/...` (never pass `.idb`/`.i64` database files; pass the binary itself). Check `binary_session` (`{}`) if tool or provider availability is unclear.
2. **Choose the right provider**:
   - **Ghidra** (`provider_id: "ghidra"`): Ephemeral read-only DB by default; supports x86/x64, ARM/AArch64, PowerPC/DOL, 16-bit DOS MZ/COM, and raw firmware (`format: "raw-binary"`).
   - **IDA** (`provider_id: "ida"`): Strictly read-only; never save or close an attached user GUI database. Skip `binary_overview` on IDA (not advertised) and go straight to `analyze_function` or string/procedure searches.
   - **Hopper / Kuna**: Kuna (`provider_id: "kuna"`) caches whole-program `.c`/`.asm` exports (`raw_result.source` gives exact file + byte span for fast local search).
   - **Fast Disassembly Fallback**: `inspect_with_objdump` (`operation: "disassemble", symbol: "fn_name"`) or `execute_rizin_command` inspects specific symbols in seconds without full program auto-analysis.
3. **Locate & Decompile Efficiently**:
   - Search literal anchors (`search_strings`, `list_procedures`, `list_names` with `detail: "summary"` -> `native-inventory` view) instead of dumping thousands of unnamed `FUN_*` procedures.
   - Call `analyze_function` on specific candidate procedures. Over MCP, `analyze_function` returns a compact summary automatically and retains the full dossier under `normalized_result.parent_evidence_id`.
   - Page large pseudocode or value-flow facets via `inspect_analysis_view` (`view: {kind: "native", facet: "pseudocode", offset: 0, limit: 20000}`). Remember: `offset` and `limit` count **UTF-16 code units**, not line numbers.
4. **Memory vs File Bytes**:
   - `read_bytes` reads loader-fixed analysis memory, *not* a live process. Always check `returned_bytes` and `complete`—never pad truncated reads with zeros.
   - Use `address_to_file_offset` per address; mapping the start of a table does not prove the entire table is contiguous on disk if section boundaries or relocations intervene.
   - Uninitialized/writable pointer tables (`0x0`) are often populated by C++ global constructors (`_init_array` / TLS callbacks). Follow incoming `xrefs` for writers before concluding a slot is empty.
5. **Clean Teardown**: Call `close_binary` as soon as native queries finish so heavy JVM/decompiler processes release RAM, while session Evidence stays retained in memory.

For provider-specific configuration, Ghidra checkpoints, Rizin raw-binary mapping flags, Managed `.NET` / NativeAOT, IL2CPP, WASM, EVM, and firmware details, read [references/providers-and-static-inspectors.md](references/providers-and-static-inspectors.md).


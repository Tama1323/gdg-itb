---
name: clean-code-reconstruction
description: >-
  Write, refactor, and verify clean, modular, production-grade software and behavioral
  reconstructions derived from reverse-engineering evidence. Enforces inward dependency flow
  (domain <- application <- adapters), single-boundary parsing, explicit Result/tagged error
  algebra, zero dead or speculative code, provenance comments, and golden-oracle equivalence tests.
  Use whenever implementing, reconstructing, or refactoring code in this workspace.
---

# Clean Code & Behavioral Reconstruction Architecture

Reverse-engineered code (decompiler C, minified JS, disassembled bytecode) is full of compiler artifacts, global mutable state, magic constants, and tangled control flow. Never copy raw decompiler or minified idioms into `reconstruction/`. Instead, translate verified mechanics into clean, idiomatic, human-maintainable architecture.

## 1. Inward Dependency Architecture (Inspired by `morluto/rea`)

Organize reconstructed or newly built systems so business rules never depend on frameworks, CLI flags, UI components, or transport layers:

```text
reconstruction/src/
├── domain/        # Pure types, invariants, state transitions, math/crypto/protocol rules, tagged Result<T, E>
├── application/   # Use-cases orchestrating domain logic via narrow port interfaces
├── adapters/      # Parsers, file/network I/O, CLI/HTTP handlers, DB repositories
└── ui/            # Presentation components consuming typed view-models (governed by anti-slop-ui)
```

- **Why this matters**: When a reverse-engineered algorithm lives as a pure deterministic function in `domain/`, you can verify it against 1,000+ recorded golden test vectors in milliseconds without spinning up browsers, databases, or mocks.
- **Strict Import Direction**: `ui/` and `adapters/` depend on `application/` and `domain/`. `domain/` imports **nothing** from `adapters/`, `ui/`, or stateful third-party SDKs.

## 2. Five Non-Negotiable Clean Code Discipline Rules

1. **Normalize Once at the Owning Boundary**:
   Parse untrusted inputs (binary buffers, JSON payloads, CLI args, form strings) *once* inside an `adapters/` parser into validated `domain/` types. Downstream functions accept exact domain types rather than re-checking `typeof x === "string"` or running defensive regexes everywhere.
2. **Model Expected Failures with Tagged `Result` Algebra, Not Raw Strings**:
   Never `throw "invalid packet"` or silently swallow errors with `catch {}` / fallback zeros. Return explicit typed results (`{ ok: true, value } | { ok: false, error: { code, detail } }`) so partial inputs, truncated buffers, and unsupported versions fail closed and predictably.
3. **Replace Decompiler Names with Domain-Honest Identifiers, Keeping Provenance Links**:
   Rename `uVar3`, `sub_406400`, or `e.t.n` to intention-revealing domain names (`calculateStereoPan`, `parseSessionFrame`), and attach a concise provenance docblock at the function boundary citing the REA `evidence_id` or binary address/offset—without littering every line with noisy comments.
4. **Small Cohesive Functions & Zero Speculative Abstraction**:
   Each function does one clear job (`<40` lines ideal; keep module files `<300` lines). Introduce an interface or helper only when it removes *observed* complexity—never build generic `AbstractFactoryManager` wrappers for a single concrete implementation.
5. **Delete Superseded Code Immediately**:
   When fixing a bug or refining a reconstructed formula, fix the producing boundary and delete old aliases, commented-out blocks, and dead shims in the same edit.

## 3. Fail-Closed Equivalence Verification ("Give the Agent a Check")

A reconstruction is not done when it compiles; it is done when an executable oracle proves equivalence against observed evidence:

1. **Golden Vector Oracle Tests**: Capture real input/output pairs, byte slices, or state transitions from the target (`evidence/ledger.json`) into `reconstruction/tests/` and assert exact output parity (including boundary values, signed/unsigned overflow, endianness, and error rejections).
2. **REA Structural Verifiers**: When comparing against an original binary or bundle via REA, use `compare_functions` (passing complete `parent_evidence_id`s), `compare_artifacts`, or `verify_reconstruction`—treating `unknown` or `truncated` coverage as non-passing until resolved or documented in `SPEC.md`.
3. **Workspace Gate**: Run `node scripts/verify-workspace.mjs` after every implementation milestone and inspect the output as concrete evidence.

For concrete TypeScript/Python/C clean boundary templates, `Result<T, E>` patterns, and oracle test harnesses, read [references/clean-architecture-patterns.md](references/clean-architecture-patterns.md).


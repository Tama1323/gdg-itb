---
paths:
  - "reconstruction/**"
  - "scripts/**"
---
- Maintain strict inward dependency flow: `reconstruction/src/domain/` must never import from `adapters/`, `ui/`, or stateful framework SDKs.
- Normalize untrusted binary/JSON/CLI inputs once at the `adapters/` boundary and return explicit tagged `Result` objects (`{ ok: true, value } | { ok: false, error }`) instead of throwing raw strings or returning silent fallback zeros.
- Replace raw decompiler identifiers (`uVar1`, `FUN_00401000`) with domain-honest names while preserving a concise provenance reference (`ev_...` or offset) in the function's docblock.
- Pair every reconstructed domain rule with a deterministic golden-vector test in `reconstruction/tests/` using `node:test`.


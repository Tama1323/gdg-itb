---
paths:
  - "targets/**"
  - "evidence/**"
---
- Never modify, patch, strip, or rename files inside `targets/raw/`; treat `targets/raw/` as immutable SHA-256 ground truth. Write unpacked archives, Wakaru-recovered JS, and decompiled listings into `targets/extracted/`.
- Every claim added to `evidence/ledger.json` must set `epistemicStatus` to `observed`, `derived`, `inferred`, or `unknown` and cite its REA `evidence_id` (`ev_...`) or exact file path + byte/line offset.
- When saving full REA CLI outputs, write them under `evidence/bundles/*.json` rather than pasting large raw JSON blobs into `evidence/ledger.json`.


# Target Specification & Definition of Done (`SPEC.md`)

> Update this specification via `node scripts/init-target.mjs` or by interviewing the user before starting reconstruction. Point the read-only `reviewer` subagent at this file before final handoff.

## 1. Target Identity
- **Target Name**: *(Pending target initialization)*
- **Artifact Type**: `auto` (`native` | `web-js` | `electron` | `android` | `apple` | `dotnet` | `firmware` | `capture`)
- **Immutable Source Path(s)**: `targets/raw/`
- **Execution Boundary**: Static-first (`allowRuntimeExecution: false` unless explicitly authorized in `re.config.json`)

## 2. Investigation Questions
List the specific behaviors, algorithms, or protocols that must be answered from evidence:

- [ ] **Q1 (Entry & Dispatch)**: How is the target feature triggered and routed? *(Required evidence: static call-graph / IPC / route table)*
- [ ] **Q2 (Core Logic / Data Format)**: What exact transformation, state machine, or wire schema governs the output? *(Required evidence: pseudocode + byte/AST source range)*
- [ ] **Q3 (Edge Cases & Constraints)**: How does the target handle invalid inputs, bounds, auth/signatures, or errors? *(Required evidence: branch conditions / captured error payloads)*

## 3. Reconstruction Scope & Architecture
- **Domain Logic (`reconstruction/src/domain/`)**: Pure, deterministic functions and tagged `Result<T, E>` error handling with zero UI/IO coupling.
- **Boundary Adapters (`reconstruction/src/adapters/`)**: Format-aware binary/JSON parsers normalizing inputs once at the edge.
- **Interface / Report (`reconstruction/src/ui/` or `reports/`)**: Calibrated with `anti-slop-ui` (`paper-steel` | `forensic-obsidian` | `slate-verdigris`), covering loading, empty, error, hover, active, and focus-visible states.

## 4. Acceptance Criteria (Pass/Fail Checks)
1. Raw artifacts in `targets/raw/` retain 100% matching SHA-256 digests in `evidence/ledger.json`.
2. Every verified claim in `evidence/ledger.json` cites a concrete `evidence_id` or file byte/line span; unresolved questions are explicitly listed under `unknowns`.
3. Golden-vector tests in `reconstruction/tests/` pass against observed target inputs/outputs.
4. `node scripts/verify-workspace.mjs` exits with code `0` (raw hash integrity + domain boundary check + oracle tests + anti-slop UI audit).


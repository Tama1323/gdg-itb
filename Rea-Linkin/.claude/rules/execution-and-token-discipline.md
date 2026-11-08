# Execution, Skill-Matching & Token-Economy Rules

## 1. Zero-Waste Skill Matching (`SKILL_SUMMARY.md` First)
- At the start of any task, match the prompt against `d:/Lomba/itb/SKILL_SUMMARY.md` instead of reading multiple `SKILL.md` files speculatively.
- Load **only** the 1–2 `SKILL.md` files directly required for the current step, and read `references/*.md` subsections strictly on demand when a specific schema or recovery table is needed.

## 2. Mandatory Step-by-Step Execution (`TASKS.md` Workflow)
- **Never execute a multi-stage request all at once.** Before making code changes or running deep analysis, write or update a structured **Task -> Subtask -> Gate** checklist in `d:/Lomba/itb/TASKS.md`.
- Execute **one Task (and its Subtasks) at a time**:
  1. Complete the current Task's subtasks.
  2. Run that Task's verification check/gate.
  3. Update `TASKS.md` (`[x]`) and report concise status before moving to the next major phase (pause for user confirmation whenever requirements are ambiguous, a destructive/runtime action is proposed, or the user wants review per stage).
- If the user asks *how* to approach something, answer concisely with the proposed step-by-step plan first rather than jumping unasked into file mutations.

## 3. Token & Response Discipline (CLI-Grade Conciseness)
- Minimize output tokens without sacrificing technical accuracy: omit filler preambles/postambles (*"Here is what I will do next..."*, *"Based on the information provided..."*, *"Here is the summary..."*).
- Answer direct questions in 1–4 lines when detail is not requested; always return **absolute file paths** when referencing workspace files.
- Batch independent `Read` / `Grep` / `Glob` calls in parallel within the same tool turn; delegate wide exploratory searches to read-only subagents (`research` / `Explore`) so raw search noise stays out of main context.
- Explain non-trivial or state-changing shell commands in one short sentence before/when running them.

## 4. Codebase Conventions, Verification & Git Restraint
- **Never assume libraries or scripts exist**: Inspect `package.json`, `Cargo.toml`, `pyproject.toml`, `re.config.json`, `--help`, and neighboring files before importing packages or running flags.
- **Minimal, High-Signal Comments**: Do not add obvious line-by-line code comments; comment only complex invariants or reverse-engineering provenance (`ev_...` / byte offsets).
- **Always Run Checks**: After completing code or UI subtasks, run `node scripts/verify-workspace.mjs` (plus any project lint/typecheck commands in `CLAUDE.md`).
- **Never Auto-Commit**: Never run `git commit` or `git push` unless the user explicitly asks in that prompt.
- **Defensive & Authorized Scope Only**: Refuse to write, improve, or operationalize malware or malicious code regardless of framing; restrict reverse engineering strictly to authorized analysis, security auditing, interoperability, and clean reconstruction.


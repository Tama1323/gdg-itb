---
paths:
  - "**/*.html"
  - "**/*.css"
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.vue"
  - "**/*.svelte"
  - "reports/**"
---
- Reference semantic CSS tokens (`--page`, `--surface`, `--ink`, `--muted`, `--line`, `--accent`) from `.claude/skills/anti-slop-ui/references/design-tokens.css`; never hardcode purple/indigo AI gradients (`#8b5cf6`, `#6366f1`), neon glows, or pure `#000000` backgrounds.
- Pair `Plus Jakarta Sans`, `Satoshi`, or `Geist` (or `Source Serif 4` for long-form dossiers) with `JetBrains Mono` (`font-variant-numeric: tabular-nums` strictly on real hex offsets, digests, code, and aligned numeric metrics—never decorative eyebrows). Avoid defaulting to `Inter`.
- Use left-anchored or asymmetric split layouts, `1px solid var(--line)` dividers instead of nested cards, concentric border radii, `100dvh` instead of `100vh`/`h-screen`, `minmax(0, 1fr)` grid tracks, and crisp inline SVGs (zero raw emojis).
- Run `node .claude/skills/anti-slop-ui/scripts/audit-anti-slop.mjs` before completing UI or report edits.


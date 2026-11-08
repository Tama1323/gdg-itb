---
name: anti-slop-ui
description: >-
  Design and implement human-crafted, non-AI-looking interfaces, reconstructed web apps, dashboards,
  and reverse-engineering reports with strict layout, typography, and color calibration. Eliminates
  LLM visual clichés (purple/indigo gradients, generic Inter defaults, centered 3-card SaaS rows,
  nested card clutter, raw emojis, and buzzword copy). Make sure to use this skill whenever creating,
  styling, reviewing, or reconstructing HTML, CSS, React/Next.js/Tailwind UI, SVG diagrams, or
  visual documentation.
---

# Anti-Slop Layout, Typography & Color System

LLMs regress toward a statistical average when generating interfaces: centered hero text, indigo-to-purple gradients, `Inter` everywhere, three identical rounded cards in a row, raw emojis as icons, and hollow startup copy. Follow these calibrated rules so every reconstructed UI, tool dashboard, or technical dossier reads like deliberate human design engineering.

## 1. Typography Selection & Hierarchy (No Generic Slop)

Typography carries 80% of an interface's craft before a single color is applied:

- **Choose Domain-Specific Font Pairings (Skip Default `Inter`)**:
  - **Software UI / Reconstructed App / Workbench**: Pair **`Plus Jakarta Sans`**, **`Satoshi`**, or **`Geist`** for UI/display with **`JetBrains Mono`** or **`IBM Plex Mono`** for technical values. Never put serif fonts inside dense operational dashboards.
  - **Editorial Dossier / Case Study / Technical Paper**: Pair **`Source Serif 4`** or **`Newsreader`** (or REA's crisp optical sans stack) for long-form reading with **`IBM Plex Mono`** for assembly/hex/JSON excerpts.
- **Optical Proportions**:
  - **Display & Section Headings (`h1`–`h3`)**: Weight `600–650`, tight tracking (`letter-spacing: -0.025em` to `-0.035em`), tight leading (`1.12–1.2`). Establish hierarchy through weight and contrast rather than screaming `5rem` font sizes inside app toolbars.
  - **Body Prose**: `1rem` (`16px`), `line-height: 1.65`, measure capped at `max-width: 65ch`, `font-synthesis: none`.
  - **Functional Monospace Only**: Apply monospace + `font-variant-numeric: tabular-nums` strictly to memory addresses (`0x00406400`), SHA-256 digests, timestamps, code blocks, and aligned numeric table columns. Do **not** sprinkle uppercase monospace eyebrows (`// 01 · SYSTEM · AI ENGINE`) onto marketing headers—that has become an instant AI tell.
- **Zero FOUT**: Self-host WOFF2 or tune fallback metrics (`size-adjust`) so headings never flash unstyled fallback text and reflow the layout on load.

## 2. Color Calibration (The Purple/Neon Ban & Semantic Tokens)

- **Forbidden AI Color Tells**:
  - **No Purple/Indigo/Magenta Slop**: Never default to `#6366f1`, `#8b5cf6`, `#a855f7`, or cyan-to-purple gradients unless reconstructing a target whose verified brand bytes literally use that exact hex.
  - **No Outer Neon Glows or Pure `#000000`**: Replace glowing `box-shadow`s with hairline borders (`1px solid var(--line)`) or subtle multi-stop ambient elevation. Use warm charcoal (`#141619`) or deep slate (`#11161d`) instead of dead `#000000`.
- **Single-Accent Token Architecture**:
  Map every color in code to semantic CSS custom properties (`--page`, `--surface`, `--surface-raised`, `--ink`, `--muted`, `--line`, `--accent`, plus semantic `--status-ok`, `--status-warn`, `--status-err`). Use **at most 1 primary accent** (`saturation < 80%`) so neutral grays build structure and color exclusively signals action or key evidence.
  Pick one of the three ready-made calibrated light/dark palettes in [references/design-tokens.css](references/design-tokens.css) (or extract the exact verified palette from `re.config.json`):
  1. **`paper-steel`** *(REA Publication Default)*: Crisp white `#ffffff` / ink `#20252b` / muted steel blue `#294f82` (Dark: `#181a20` / `#dce2ec` / `#7aa2f7`).
  2. **`forensic-obsidian`** *(Binary & Workbench Tools)*: Warm stone `#f7f6f2` or charcoal `#121417` / burnt copper-amber `#b86425` (`#e08a44` dark).
  3. **`slate-verdigris`** *(Data, FinTech & Systems)*: Mineral off-white `#f5f7f6` / deep pine ink `#16201d` / calibrated verdigris `#1b6b57` (`#4db699` dark).
- **Interactive Contrast Rule**: `:hover`, `:active`, and `:focus-visible` states must *increase* perceptual contrast (never wash text out toward the background).

## 3. Spatial Layout & Structural Restraint

- **5s / 10s / 15s Reading Rhythm** *(from REA's paper standard)*: Within 5 seconds a reader sees the task and primary state; within 10 seconds the primary workspace or SVG flow shows the relationship; within 15 seconds the primary control or command is actionable.
- **Break Centered SaaS Templates**:
  - Never ship `"Centered Badge + Centered Gradient H1 + 2 Pill Buttons + 3 Equal Feature Cards"`.
  - Anchor headings and primary workflows to a clean **left alignment axis**, asymmetric 2-column split (`minmax(0, 1.35fr) minmax(0, 1fr)`), or dense workbench pane layout, collapsing cleanly to a single column below `768px`.
- **Kill Nested Card Fatigue**:
  - Do not put cards inside cards inside cards. Separate metrics, table groups, and inspector panes with whitespace and `1px solid var(--line)` top/bottom dividers (`border-top` / `divide-y`). Reserve elevated surfaces for modals, popovers, or genuinely distinct interactive modules.
- **Mechanical Layout Guards**:
  - Use `min-height: 100dvh` instead of `100vh` / `h-screen` to prevent mobile URL-bar jump.
  - Use `minmax(0, 1fr)` on CSS Grid tracks containing code blocks, hex dumps, or paths so long strings scroll inside their container instead of causing page-level horizontal overflow.
  - Keep persistent chrome (topbars, toolbars, status strips) at a **fixed height** with `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` so transient status text never pushes controls down.
  - When nesting rounded corners, enforce **concentric radii**: `child_radius = max(0px, parent_radius - gap)`.

## 4. Icons, States, Authentic Copy & Diagrams

- **Strict Zero-Emoji Rule**: Never place raw emojis (`🚀`, `✨`, `🔍`, `✅`) in UI components, buttons, nav items, or technical headings. Use clean inline SVG primitives or Phosphor/Radix icons with a consistent `1.5` or `1.75` stroke width.
- **Complete All 6 Interactive States**: Implement **Default**, **Hover**, **Active** (`transform: translateY(0.5px)`), **Focus-visible** (`2px solid var(--accent)` with offset), **Loading** (layout-matched skeleton, not a bare spinner), and **Actionable Empty / Error** states.
- **Concrete Copy & Real Data**: Ban hollow AI verbs (*"Elevate, Seamless, Unleash, Next-Gen, Delve, Supercharge"*), fake names (*"Acme, NexusFlow, John Doe"*), and fake round numbers (`99.99%`). Use concrete engineering verbs (`inspect`, `trace`, `decode`, `compare`, `verify`) and authentic recorded shapes.
- **Publication SVG Diagrams**: Draw architecture/flow diagrams as crisp flat SVGs using `--ink`, `--muted`, `--line`, and `--accent`—no 3D bevels, drop-shadow blobs, or rasterized blurry text.

## 5. Run the Deterministic Anti-Slop Check

Before finishing any UI or report task, run:

```powershell
node .claude/skills/anti-slop-ui/scripts/audit-anti-slop.mjs reconstruction reports
```

Fix every flagged violation (exit code `2`) until the script exits `0`. See [references/anti-slop-checklist.md](references/anti-slop-checklist.md) for visual review criteria.


# Pre-Ship Anti-Slop Visual & UX Checklist

Review every generated or reconstructed screen/report against these concrete checks before marking work complete:

## 1. Typography Audit
- [ ] Primary UI/display font is explicitly declared (`Plus Jakarta Sans`, `Satoshi`, `Geist`, or `Source Serif 4` for editorial)—not browser-default Arial or uncalibrated `Inter`.
- [ ] Monospace (`JetBrains Mono` / `IBM Plex Mono` + `tabular-nums`) appears *only* on genuine technical tokens (hex addresses, hashes, metrics, code, timestamps)—never as decorative uppercase eyebrow filler.
- [ ] Body copy stays within `65ch` width with `1.6+` line-height.

## 2. Color & Contrast Audit
- [ ] Zero purple/indigo/pink AI gradients (`from-purple-*`, `via-indigo-*`, `#8b5cf6`, `#6366f1`) or neon outer `box-shadow` glows.
- [ ] Zero raw `#000000` canvas backgrounds.
- [ ] All colors reference semantic tokens (`var(--page)`, `var(--ink)`, `var(--accent)`, etc.) with at most **one** primary accent color.
- [ ] Both Light and Dark themes maintain crisp WCAG AA (`>=4.5:1` body, `>=3:1` UI) readability, and `:hover`/`:focus-visible` states *increase* contrast.

## 3. Layout & Spatial Audit
- [ ] No "Centered Pill Badge + Centered Giant H1 + 3 Equal Feature Cards" cliché layout.
- [ ] Grouping uses spacing and `1px solid var(--line)` hairline dividers instead of nesting cards inside cards.
- [ ] Nested rounded elements use concentric radii (`child_radius <= parent_radius - gap`).
- [ ] Full-height containers use `100dvh` (never `100vh` / `h-screen`), and CSS Grid columns containing code/paths use `minmax(0, 1fr)` with zero horizontal page scroll at `375px` mobile width.
- [ ] Persistent headers/toolbars/status regions hold constant height when messages change.

## 4. States, Copy & Icons Audit
- [ ] Zero raw emojis in UI markup, buttons, badges, or headings (clean stroke-consistent SVGs only).
- [ ] Zero AI buzzwords (*Seamless, Elevate, Unleash, Next-Gen, Delve, Supercharge*) or placeholder slop (*John Doe, Acme, 99.99%*).
- [ ] Interactive views cover Default, Hover, Active, Focus-visible, Loading Skeleton, and Actionable Empty/Error states.


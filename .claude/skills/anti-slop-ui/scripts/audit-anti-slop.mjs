#!/usr/bin/env node
/**
 * Deterministic Anti-Slop Auditor for UI, Frontend & Investigation Reports.
 * Scans .html, .css, .tsx, .jsx, .vue, .svelte files for common LLM UI clichés.
 * Exit codes:
 *   0 = Clean (zero violations)
 *   2 = Violations detected (blocks Claude Code Stop hook with actionable stderr)
 */
import fs from "node:fs";
import path from "node:path";

const UI_EXTENSIONS = new Set([".html", ".css", ".tsx", ".jsx", ".vue", ".svelte"]);
const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "raw"]);

const RULES = [
  {
    id: "NO_AI_PURPLE_GRADIENT",
    description: "Avoid generic AI purple/indigo/fuchsia gradients and hexes (#8b5cf6, #6366f1, #a855f7, from-purple-*, to-pink-*).",
    regex: /\b(?:from|via|to)-(?:purple|indigo|violet|fuchsia)-\d{2,3}\b|#(8b5cf6|6366f1|a855f7|ec4899|7c3aed)\b/i,
  },
  {
    id: "NO_PURE_BLACK_BG",
    description: "Avoid pure #000000 backgrounds; use calibrated neutral tokens (--page, #121417, #15181e).",
    regex: /(?:background(?:-color)?\s*:\s*#000(?:000)?\b|\bbg-black\b)/i,
  },
  {
    id: "NO_BUGGY_H_SCREEN",
    description: "Use min-h-[100dvh] or 100dvh instead of h-screen / 100vh to prevent mobile viewport jumping.",
    regex: /\bh-screen\b|\bmin-h-screen\b|:\s*100vh\b/,
  },
  {
    id: "NO_DEFAULT_INTER_FONT",
    description: "Avoid defaulting to Inter font; select Plus Jakarta Sans, Satoshi, Geist, Source Serif 4, or JetBrains Mono.",
    regex: /font-family\s*:[^;]*\bInter\b|fonts\.googleapis\.com\/css2\?family=Inter\b/i,
  },
  {
    id: "NO_RAW_UI_EMOJI",
    description: "Do not use raw emojis as UI icons or heading prefixes; use clean SVG icons.",
    regex: /[\u{1F300}-\u{1FAFF}\u{2728}\u{1F680}\u{1F525}\u{1F4A1}]/u,
  },
  {
    id: "NO_AI_BUZZWORD_COPY",
    description: "Replace AI marketing buzzwords with concrete domain verbs.",
    regex: /\b(Unleash|Supercharge|Next-Gen|Revolutionize|Delve into|Seamlessly elevate)\b/i,
  },
];

function collectFiles(targetPath, acc = []) {
  if (!fs.existsSync(targetPath)) return acc;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    if (UI_EXTENSIONS.has(path.extname(targetPath).toLowerCase())) acc.push(targetPath);
    return acc;
  }
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    collectFiles(path.join(targetPath, entry.name), acc);
  }
  return acc;
}

const args = process.argv.slice(2);
const scanRoots = args.length > 0 ? args : ["reconstruction", "reports"];
const files = scanRoots.flatMap((root) => collectFiles(path.resolve(process.cwd(), root)));

const findings = [];

for (const filePath of files) {
  const content = fs.readFileSync(filePath, "utf8");
  if (content.includes("anti-slop-ignore-file")) continue;
  const lines = content.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (line.includes("anti-slop-ignore")) return;
    for (const rule of RULES) {
      const match = line.match(rule.regex);
      if (match) {
        findings.push({
          file: path.relative(process.cwd(), filePath).replace(/\\/g, "/"),
          line: index + 1,
          ruleId: rule.id,
          snippet: match[0],
          help: rule.description,
        });
      }
    }
  });
}

if (findings.length > 0) {
  process.stderr.write(`[anti-slop-audit] FAIL — ${findings.length} issue(s) across ${files.length} scanned UI file(s):\n`);
  for (const f of findings) {
    process.stderr.write(`  - ${f.file}:${f.line} [${f.ruleId}] matched "${f.snippet}" -> ${f.help}\n`);
  }
  process.exit(2);
}

process.stdout.write(`[anti-slop-audit] PASS — ${files.length} UI/report file(s) verified clean.\n`);
process.exit(0);


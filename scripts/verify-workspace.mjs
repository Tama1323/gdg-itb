#!/usr/bin/env node
/**
 * Workspace Verification Gate (`verify-workspace.mjs`)
 * Deterministic Pass/Fail check for Claude Code (`Stop` hook) & Antigravity:
 *  1. Raw target SHA-256 immutability check (`targets/raw/` vs `evidence/ledger.json`)
 *  2. Evidence ledger epistemic & provenance check (`observed`/`derived`/`inferred`/`unknown`)
 *  3. Clean Architecture boundary check (`domain/` imports zero `adapters/` or `ui/` modules)
 *  4. Configured test/typecheck commands from `re.config.json`
 *  5. Anti-Slop UI & report audit (`audit-anti-slop.mjs`)
 *
 * Exit codes:
 *   0 = All checks passed
 *   2 = Actionable check failed (blocks Claude Code Stop hook and feeds stderr to model)
 */
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "..");
const CONFIG_PATH = path.join(WORKSPACE_ROOT, "re.config.json");
const LEDGER_PATH = path.join(WORKSPACE_ROOT, "evidence", "ledger.json");
const REQUIRED_GOVERNANCE_FILES = [
  "SKILL_SUMMARY.md",
  "TASKS.md",
  ".claude/rules/execution-and-token-discipline.md",
  ".claude/settings.json",
  ".agents/hooks.json",
  ".agents/skills.json",
];
const ANTI_SLOP_SCRIPT = path.join(
  WORKSPACE_ROOT,
  ".claude",
  "skills",
  "anti-slop-ui",
  "scripts",
  "audit-anti-slop.mjs"
);

const VALID_EPISTEMIC = new Set(["observed", "derived", "inferred", "unknown"]);
const CODE_EXTENSIONS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py", ".rs"]);

const failures = [];

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(filePath, "r");
  const buf = Buffer.alloc(64 * 1024);
  try {
    let n = 0;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest("hex");
}

function walkCodeFiles(dirPath, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkCodeFiles(full, out);
    } else if (CODE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

// 1. Validate required governance files, re.config.json & evidence/ledger.json
for (const relFile of REQUIRED_GOVERNANCE_FILES) {
  const absFile = path.join(WORKSPACE_ROOT, relFile);
  if (!fs.existsSync(absFile) || fs.statSync(absFile).size === 0) {
    failures.push(`Missing or empty governance/router file: ${relFile}`);
  }
}

let config;
try {
  config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
} catch (error) {
  failures.push(`Invalid or missing re.config.json: ${error.message}`);
}

if (fs.existsSync(LEDGER_PATH)) {
  try {
    const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));

    for (const art of ledger.artifacts ?? []) {
      const absArt = path.resolve(WORKSPACE_ROOT, art.path);
      if (!fs.existsSync(absArt)) {
        failures.push(`Pinned raw artifact missing on disk: ${art.path}`);
        continue;
      }
      const actualHash = sha256File(absArt);
      if (actualHash !== art.sha256) {
        failures.push(
          `SHA-256 mismatch on protected raw artifact ${art.path} (expected ${art.sha256}, got ${actualHash}).`
        );
      }
    }

    for (const [idx, finding] of (ledger.findings ?? []).entries()) {
      if (!VALID_EPISTEMIC.has(finding.epistemicStatus)) {
        failures.push(
          `evidence/ledger.json findings[${idx}] has invalid epistemicStatus "${finding.epistemicStatus}" (expected observed|derived|inferred|unknown).`
        );
      }
      if (
        (finding.epistemicStatus === "observed" || finding.epistemicStatus === "derived") &&
        (!finding.provenance || String(finding.provenance).trim().length === 0)
      ) {
        failures.push(
          `evidence/ledger.json findings[${idx}] ("${finding.id ?? idx}") is marked ${finding.epistemicStatus} without a provenance citation (ev_... or file offset).`
        );
      }
    }
  } catch (error) {
    failures.push(`Invalid JSON in evidence/ledger.json: ${error.message}`);
  }
} else {
  failures.push("Missing evidence/ledger.json.");
}

// 2. Clean Architecture Domain Boundary Check
if (config?.architecture?.domainDir) {
  const domainAbs = path.resolve(WORKSPACE_ROOT, config.architecture.domainDir);
  const forbidden = config.architecture.forbiddenDomainImports ?? [];
  for (const file of walkCodeFiles(domainAbs)) {
    const text = fs.readFileSync(file, "utf8");
    const rel = path.relative(WORKSPACE_ROOT, file).replace(/\\/g, "/");
    for (const pattern of forbidden) {
      const importRegex = new RegExp(
        `(?:from\\s+["'][^"']*${pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^"']*["']|require\\(\\s*["'][^"']*${pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^"']*["']\\s*\\))`
      );
      if (importRegex.test(text)) {
        failures.push(
          `Clean Architecture violation in ${rel}: domain layer must not import "${pattern}". Move I/O or UI wiring to adapters/ or ui/.`
        );
      }
    }
  }
}

// 3. Run Configured Checks (e.g., node --test)
for (const checkCmd of config?.checks ?? []) {
  const res = spawnSync(checkCmd, {
    cwd: WORKSPACE_ROOT,
    shell: true,
    encoding: "utf8",
  });
  if (res.status !== 0) {
    failures.push(
      `Check failed (${checkCmd}):\n${(res.stderr || res.stdout || "").trim()}`
    );
  }
}

// 4. Run Anti-Slop UI & Report Audit
if (fs.existsSync(ANTI_SLOP_SCRIPT)) {
  const audit = spawnSync(
    process.execPath,
    [ANTI_SLOP_SCRIPT, "reconstruction", "reports"],
    { cwd: WORKSPACE_ROOT, encoding: "utf8" }
  );
  if (audit.status !== 0) {
    failures.push((audit.stderr || audit.stdout || "Anti-Slop audit failed.").trim());
  }
}

if (failures.length > 0) {
  process.stderr.write(`[verify-workspace] FAIL (${failures.length} check(s) failed):\n`);
  for (const item of failures) {
    process.stderr.write(`  * ${item}\n`);
  }
  process.exit(2);
}

process.stdout.write(
  "[verify-workspace] PASS — Raw target SHA-256 intact, Evidence ledger valid, Clean Architecture boundaries clean, Oracle tests green, Anti-Slop audit clean.\n"
);
process.exit(0);


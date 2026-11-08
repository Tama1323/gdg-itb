#!/usr/bin/env node
/**
 * Deterministic PreToolUse Guard for Raw Reverse-Engineering Targets & Secrets.
 * Compatible with BOTH:
 *  - Claude Code (.claude/settings.json -> tool_input.file_path, exit 2 + stderr to block)
 *  - Antigravity (.agents/hooks.json   -> toolCall.args.Path, stdout {"decision":"deny"} to block)
 */
import fs from "node:fs";
import path from "node:path";

const rawInput = fs.readFileSync(0, "utf8").trim();
if (!rawInput) {
  process.exit(0);
}

let payload;
try {
  payload = JSON.parse(rawInput);
} catch {
  process.exit(0);
}

const isAntigravity = Boolean(payload && typeof payload === "object" && payload.toolCall);
const candidatePath =
  payload?.toolCall?.args?.Path ??
  payload?.tool_input?.file_path ??
  payload?.tool_input?.path ??
  "";

if (typeof candidatePath !== "string" || candidatePath.length === 0) {
  if (isAntigravity) {
    process.stdout.write(JSON.stringify({ decision: "allow" }));
  }
  process.exit(0);
}

const normalized = path.normalize(candidatePath).replace(/\\/g, "/").toLowerCase();
const baseName = path.basename(normalized);

const touchesRawTargets =
  normalized.includes("/targets/raw/") || normalized.startsWith("targets/raw/");
// Note: writing a initial README/.gitkeep is still inside targets/raw, so block ALL mutations to raw artifacts once placed, except .gitkeep
const isGitkeep = baseName === ".gitkeep";
const touchesDotEnv =
  (baseName === ".env" || baseName.startsWith(".env.")) && baseName !== ".env.example";
const touchesSecretsDir =
  normalized.includes("/secrets/") || normalized.startsWith("secrets/");

if ((touchesRawTargets && !isGitkeep) || touchesDotEnv || touchesSecretsDir) {
  const reason = touchesRawTargets
    ? `Blocked write to immutable ground-truth directory 'targets/raw/' (${candidatePath}). Write unpacked or modified files to 'targets/extracted/' instead.`
    : `Blocked write to protected secret file (${candidatePath}).`;

  if (isAntigravity) {
    process.stdout.write(JSON.stringify({ decision: "deny", reason }));
    process.exit(0);
  }
  process.stderr.write(`[guard-raw-targets] ${reason}\n`);
  process.exit(2);
}

if (isAntigravity) {
  process.stdout.write(JSON.stringify({ decision: "allow" }));
}
process.exit(0);


#!/usr/bin/env node
/**
 * Target Initializer & Execution Switcher (`init-target.mjs`)
 * Prepares d:/Lomba/itb for a new reverse-engineering target in one command:
 *   node scripts/init-target.mjs --name "TargetApp" --type electron --path "targets/raw/app.asar" --palette forensic-obsidian --goal "Trace clipboard IPC"
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "..");
const CONFIG_PATH = path.join(WORKSPACE_ROOT, "re.config.json");
const LEDGER_PATH = path.join(WORKSPACE_ROOT, "evidence", "ledger.json");
const SPEC_PATH = path.join(WORKSPACE_ROOT, "SPEC.md");

const VALID_TYPES = new Set([
  "auto",
  "native",
  "web-js",
  "electron",
  "android",
  "apple",
  "dotnet",
  "firmware",
  "capture",
]);
const VALID_PALETTES = new Set(["paper-steel", "forensic-obsidian", "slate-verdigris"]);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      out[key] = "true";
    } else {
      out[key] = next;
      i += 1;
    }
  }
  return out;
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(filePath, "r");
  const buf = Buffer.alloc(64 * 1024);
  try {
    let bytesRead = 0;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest("hex");
}

function collectRawArtifacts(targetRelOrAbs) {
  const resolved = path.resolve(WORKSPACE_ROOT, targetRelOrAbs);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Target path does not exist: ${resolved}`);
  }
  const stat = fs.statSync(resolved);
  if (stat.isFile()) {
    return [
      {
        path: path.relative(WORKSPACE_ROOT, resolved).replace(/\\/g, "/"),
        bytes: stat.size,
        sha256: sha256File(resolved),
      },
    ];
  }
  const entries = [];
  for (const item of fs.readdirSync(resolved, { withFileTypes: true })) {
    if (item.name === ".gitkeep") continue;
    const full = path.join(resolved, item.name);
    if (item.isFile()) {
      const fstat = fs.statSync(full);
      entries.push({
        path: path.relative(WORKSPACE_ROOT, full).replace(/\\/g, "/"),
        bytes: fstat.size,
        sha256: sha256File(full),
      });
    }
  }
  return entries;
}

const args = parseArgs(process.argv.slice(2));
if (args.help === "true") {
  process.stdout.write(
    [
      "Usage: node scripts/init-target.mjs [options]",
      "  --name <TargetName>       Human-readable target name",
      "  --type <TargetType>       auto | native | web-js | electron | android | apple | dotnet | firmware | capture",
      "  --path <ArtifactPath>     File or folder under targets/raw/ (optional if hashing existing targets/raw/)",
      "  --mode <ExecutionMode>    static-first | static-only | passive-capture | full-reconstruction",
      "  --palette <Palette>       paper-steel | forensic-obsidian | slate-verdigris",
      "  --goal <GoalText>         Concise statement of what to reverse-engineer or reconstruct",
      "",
    ].join("\n")
  );
  process.exit(0);
}

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
const ledger = fs.existsSync(LEDGER_PATH)
  ? JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"))
  : { schemaVersion: 1, target: {}, artifacts: [], findings: [], unknowns: [] };

if (args.name) {
  config.target.name = args.name;
  config.target.slug = args.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
if (args.type) {
  if (!VALID_TYPES.has(args.type)) {
    process.stderr.write(`Invalid --type "${args.type}". Allowed: ${[...VALID_TYPES].join(", ")}\n`);
    process.exit(1);
  }
  config.target.type = args.type;
}
if (args.mode) {
  config.execution.mode = args.mode;
  config.execution.allowRuntimeExecution = args.mode === "passive-capture" || args.mode === "full-reconstruction";
}
if (args.palette) {
  if (!VALID_PALETTES.has(args.palette)) {
    process.stderr.write(`Invalid --palette "${args.palette}". Allowed: ${[...VALID_PALETTES].join(", ")}\n`);
    process.exit(1);
  }
  config.design.palette = args.palette;
}
if (args.goal) {
  config.target.goal = args.goal;
}

const scanTarget = args.path ?? "targets/raw";
const artifacts = collectRawArtifacts(scanTarget);
config.target.rawPaths = artifacts.map((a) => a.path);

ledger.updatedAt = new Date().toISOString();
ledger.target = {
  name: config.target.name,
  slug: config.target.slug,
  type: config.target.type,
  goal: config.target.goal,
};
ledger.artifacts = artifacts;

fs.writeFileSync(CONFIG_PATH, `${JSON.stringify(config, null, 2)}\n`, "utf8");
fs.writeFileSync(LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`, "utf8");

if (fs.existsSync(SPEC_PATH) && (args.name || args.type || args.goal)) {
  let spec = fs.readFileSync(SPEC_PATH, "utf8");
  spec = spec.replace(/^- \*\*Target Name\*\*:.*$/m, `- **Target Name**: ${config.target.name}`);
  spec = spec.replace(/^- \*\*Artifact Type\*\*:.*$/m, `- **Artifact Type**: \`${config.target.type}\``);
  fs.writeFileSync(SPEC_PATH, spec, "utf8");
}

process.stdout.write(
  `[init-target] Configured target="${config.target.name}" type="${config.target.type}" palette="${config.design.palette}" (${artifacts.length} raw artifact(s) hashed).\n`
);


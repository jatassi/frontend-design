import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const kit = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(kit, ".docs-check");
const keep = process.argv.includes("--keep");
const index = "docs/components.md";
const entries = { "@jatassi/kit": "src/index.ts", "@jatassi/kit/features": "src/features/index.ts" };
const compiled = new Set(["ts", "tsx"]);

const docs = ["README.md", ...readdirSync(join(kit, "docs")).filter((f) => f.endsWith(".md")).sort().map((f) => `docs/${f}`)];

function blocks(doc) {
  const lines = readFileSync(join(kit, doc), "utf8").split("\n");
  const found = [];
  let open = null;
  lines.forEach((line, i) => {
    if (open) {
      if (line.trim() === "```") {
        found.push(open);
        open = null;
      } else open.code.push(line);
      return;
    }
    const fence = /^```(\w+)(.*)$/.exec(line);
    if (fence) open = { lang: fence[1], info: fence[2], start: i + 2, code: [] };
  });
  if (open) throw new Error(`${doc}:${open.start - 1}: the code block never closes.`);
  return found;
}

const names = (list) =>
  list
    .split(",")
    .map((s) => s.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop())
    .filter(Boolean);

const exportNames = (file) => [...readFileSync(join(kit, file), "utf8").matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)].flatMap((m) => names(m[1]));

const importStatement = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*"([^"]+)";?/g;

function importedFrom(doc, specifier) {
  const found = new Set();
  for (const m of readFileSync(join(kit, doc), "utf8").matchAll(importStatement)) if (m[2] === specifier) for (const n of names(m[1])) found.add(n);
  return found;
}

rmSync(out, { recursive: true, force: true });
const origin = new Map();
const problems = [];
let fragments = 0;

for (const doc of docs) {
  const dir = basename(doc, ".md").toLowerCase();
  const titles = new Set();
  for (const b of blocks(doc)) {
    if (!compiled.has(b.lang)) continue;
    if (/\bfragment\b/.test(b.info)) {
      fragments++;
      continue;
    }
    const name = /title="([^"]+)"/.exec(b.info)?.[1] ?? `block-${b.start}.${b.lang}`;
    if (titles.has(name)) problems.push(`${doc}:${b.start - 1}: a second block is titled ${name}.`);
    titles.add(name);
    const code = b.code.join("\n");
    const importsOnly = code.replace(importStatement, "").trim() === "";
    const file = join(out, dir, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${importsOnly ? code.replace(/^import\b/gm, "export") : code}\n`);
    origin.set(relative(kit, file), { doc, start: b.start });
  }
}

for (const [specifier, file] of Object.entries(entries)) {
  const documented = importedFrom(index, specifier);
  for (const name of exportNames(file)) if (!documented.has(name)) problems.push(`${index}: no entry imports ${name} from ${specifier}.`);
}

writeFileSync(
  join(out, "tsconfig.json"),
  `${JSON.stringify({ extends: "../tsconfig.json", compilerOptions: { customConditions: ["source"] }, include: ["**/*.ts", "**/*.tsx"] }, null, 2)}\n`,
);
const tsc = spawnSync(join(kit, "node_modules", ".bin", "tsc"), ["-p", join(out, "tsconfig.json"), "--pretty", "false"], { cwd: kit, encoding: "utf8" });
if (tsc.error) throw tsc.error;

const where = (file, line, col) => {
  const hit = origin.get(relative(kit, resolve(kit, file)));
  return hit ? `${hit.doc}:${hit.start + Number(line) - 1}:${col}` : `${file}:${line}:${col}`;
};
for (const line of `${tsc.stdout}${tsc.stderr}`.split("\n")) {
  const m = /^(.+?)\((\d+),(\d+)\): (.*)$/.exec(line) ?? /^(.+?):(\d+):(\d+) - (.*)$/.exec(line);
  if (m) problems.push(`${where(m[1], m[2], m[3])}: ${m[4]}`);
  else if (line.trim()) problems.push(line);
}
if (tsc.status !== 0 && problems.length === 0) problems.push(`tsc exited with ${tsc.status}.`);

if (!keep && existsSync(out)) rmSync(out, { recursive: true, force: true });

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`check:docs failed with ${problems.length} problem${problems.length === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log(`check:docs compiled ${origin.size} code blocks from ${docs.length} files and skipped ${fragments} fragments. Every export has an entry in ${index}.`);

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const kit = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const branch = "kit";

function parseArgs(argv) {
  const opts = { version: undefined, remote: "origin", dry: false };
  for (const arg of argv) {
    if (arg === "--dry") opts.dry = true;
    else if (arg.startsWith("--remote=")) opts.remote = arg.slice("--remote=".length);
    else if (arg.startsWith("--")) throw new Error(`Unknown flag ${arg}.`);
    else if (opts.version) throw new Error(`Give one version, not ${opts.version} and ${arg}.`);
    else opts.version = arg;
  }
  if (!opts.version || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(opts.version)) {
    throw new Error("Usage: release.mjs <version> [--remote=<url>] [--dry], with a version such as 0.1.0.");
  }
  return opts;
}

const git = (args, { cwd = kit, env = {} } = {}) => execFileSync("git", args, { cwd, encoding: "utf8", env: { ...process.env, ...env } }).trim();

function stripSource(exports) {
  return Object.fromEntries(
    Object.entries(exports).map(([path, conditions]) => [path, Object.fromEntries(Object.entries(conditions).filter(([name]) => name !== "source"))]),
  );
}

function assemble(dir, version) {
  mkdirSync(dir);
  const manifest = JSON.parse(readFileSync(join(kit, "package.json"), "utf8"));
  delete manifest.scripts;
  delete manifest.devDependencies;
  manifest.version = version;
  manifest.exports = stripSource(manifest.exports);
  writeFileSync(join(dir, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  cpSync(join(kit, "dist"), join(dir, "dist"), { recursive: true });
  for (const extra of ["README.md", "LICENSE", "docs"]) if (existsSync(join(kit, extra))) cpSync(join(kit, extra), join(dir, extra), { recursive: true });
}

function remoteRef(remote, ref) {
  const line = git(["ls-remote", remote, ref]);
  return line ? line.split(/\s+/)[0] : undefined;
}

const opts = parseArgs(process.argv.slice(2));
const tag = `kit-v${opts.version}`;

if (remoteRef(opts.remote, `refs/tags/${tag}`)) throw new Error(`${tag} already exists on ${opts.remote}.`);

for (const script of ["build", "typecheck", "test", "check:docs"]) execFileSync("bun", ["run", script], { cwd: kit, stdio: "inherit" });

const work = mkdtempSync(join(tmpdir(), "kit-release-"));
const tree = join(work, "tree");
try {
  assemble(tree, opts.version);
  const parent = remoteRef(opts.remote, `refs/heads/${branch}`);
  if (parent) git(["fetch", "--quiet", opts.remote, `refs/heads/${branch}`]);
  const env = { GIT_DIR: git(["rev-parse", "--absolute-git-dir"]), GIT_INDEX_FILE: join(work, "index"), GIT_WORK_TREE: tree };
  git(["add", "--all", "--force", "."], { cwd: tree, env });
  const treeId = git(["write-tree"], { env });
  const commit = git(["commit-tree", treeId, ...(parent ? ["-p", parent] : []), "-m", `kit v${opts.version}`]);
  console.log(`${tag}: commit ${commit} on ${branch}${parent ? ` after ${parent}` : " (first release)"}.`);
  if (opts.dry) {
    console.log(`Dry run: nothing pushed to ${opts.remote}.`);
  } else {
    git(["push", "--quiet", opts.remote, `${commit}:refs/heads/${branch}`, `${commit}:refs/tags/${tag}`]);
    console.log(`Pushed ${branch} and ${tag} to ${opts.remote}.`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

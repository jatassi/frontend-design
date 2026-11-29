import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
if (!args.out) throw new Error("Pass --out=<file>. Optional: --stills=<folder of .jpg files>.");

const source = join(root, "dist-single", "index.html");
if (!existsSync(source)) throw new Error("dist-single/index.html is missing. Run bun run build:single first.");
const html = readFileSync(source, "utf8");

const all = (re) => [...html.matchAll(re)].map((m) => m[0]);
const title = html.match(/<title>[\s\S]*?<\/title>/)?.[0];
const fonts = all(/<link[^>]+fonts\.googleapis\.com\/css2[^>]*>/g);
const styles = all(/<style[\s\S]*?<\/style>/g);
const scripts = all(/<script[\s\S]*?<\/script>/g);
if (!title || styles.length === 0 || scripts.length === 0) throw new Error("The single-file build has no title, style or script.");

const stills = args.stills
  ? readdirSync(args.stills)
      .filter((f) => f.endsWith(".jpg"))
      .sort()
      .map((f) => `<img alt="${f.replace(/\.jpg$/, "").replaceAll("-", " ")}" src="data:image/jpeg;base64,${readFileSync(join(args.stills, f)).toString("base64")}">`)
  : [];

const fallback = `<div class="still">
<p>The live preview has not started. These are stills of the three variants.</p>
${stills.join("\n")}
</div>`;

const page = `${title}
<meta name="claude:viewport-fit-sides" content="cover">
${fonts.join("\n")}
<style>
:root { padding: 0; }
:root[data-theme="dark"] { color-scheme: dark; }
:root[data-theme="light"] { color-scheme: light; }
body { background: var(--ground); color: var(--text); font: var(--fw-body) var(--fs-body) / var(--lh-body) var(--font); }
.still { display: grid; gap: 16px; padding: 24px max(16px, env(safe-area-inset-right, 0px)) 24px max(16px, env(safe-area-inset-left, 0px)); font: 13px/1.5 Geist, system-ui, sans-serif; color: var(--muted); opacity: 0; animation: still-in 300ms ease 4s forwards; }
.still img { width: 100%; max-width: 1200px; border-radius: 10px; }
@keyframes still-in { to { opacity: 1; } }
</style>
${styles.join("\n")}
<div id="root">${fallback}</div>
${scripts.join("\n")}
`;

writeFileSync(args.out, page);
console.log(`Wrote ${args.out} (${(page.length / 1024).toFixed(0)} kB, ${stills.length} stills).`);

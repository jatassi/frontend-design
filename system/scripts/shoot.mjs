import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const allScreens = ["home", "library", "work", "nodes", "kit"];
const allPresets = ["room", "window", "liquid"];
const allThemes = ["dark", "light"];
const sizes = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const phoneInsets = { top: 47, bottom: 34, left: 0, right: 0 };
const ceilings = { dark: { max: 0.34 }, light: { min: 0.9 } };
const openStage = { dark: { max: 0.42 }, light: { min: 0.9 } };
const times = {};

function parseArgs(argv) {
  const opts = { screens: allScreens, presets: allPresets, themes: allThemes, sizes: Object.keys(sizes), css: false, motion: "full", stage: false, single: false, t: undefined, out: join(root, "shots"), dist: join(root, "dist") };
  const list = (v, allowed, name) => {
    const items = v.split(",").filter(Boolean);
    const bad = items.filter((i) => !allowed.includes(i));
    if (bad.length) throw new Error(`Unknown ${name}: ${bad.join(", ")}. Use ${allowed.join(", ")}.`);
    return items;
  };
  for (const arg of argv) {
    const [k, v = ""] = arg.replace(/^--/, "").split("=");
    if (k === "screens") opts.screens = list(v, allScreens, "screen");
    else if (k === "presets") opts.presets = list(v, allPresets, "preset");
    else if (k === "themes") opts.themes = list(v, allThemes, "theme");
    else if (k === "sizes") opts.sizes = list(v, Object.keys(sizes), "size");
    else if (k === "css") opts.css = true;
    else if (k === "motion") opts.motion = v === "reduce" ? "reduce" : "full";
    else if (k === "stage") opts.stage = true;
    else if (k === "single") opts.single = true;
    else if (k === "t") opts.t = Number(v);
    else if (k === "out") opts.out = resolve(v);
    else if (k === "dist") opts.dist = resolve(v);
    else throw new Error(`Unknown flag --${k}.`);
  }
  return opts;
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };

function serve(dir) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(dir, path);
    if (!file.startsWith(dir) || !existsSync(file) || statSync(file).isDirectory()) file = join(dir, "index.html");
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

async function waitForArtwork(page) {
  const settled = await page
    .evaluate(() => Promise.race([window.__kit.artSettled().then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))]))
    .catch(() => false);
  if (!settled) console.warn(`${page.url()}: artwork still painting after 12 s.`);
  await page.waitForFunction(() => window.__kit.probe().settled !== false, null, { timeout: 8000, polling: 100 }).catch(() => {});
}

async function shoot(context, base, { screen, preset, theme, size }, opts, failures) {
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  if (size === "phone") {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: phoneInsets }).catch(() => {});
  }
  const hash = `${preset}-${theme}-${screen}`;
  await page.goto(`${base}#${hash}`);
  await page.waitForSelector("html[data-kit-ready]", { timeout: 45000 });
  await page.evaluate(({ css, t }) => {
    window.__kit.set({ picker: "hidden" });
    window.__kit.freeze();
    if (css) window.__kit.forceStage("css");
    if (t !== undefined) window.__kit.seek(t);
  }, { css: opts.css, t: opts.t ?? times[screen] });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await waitForArtwork(page);
  await page.waitForTimeout(400);

  if (opts.stage) {
    const probe = await page.evaluate(() => {
      const points = [...document.querySelectorAll(".d-lab, .pg-title, .pg-sub, .m-tab span")].map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 2 && r.height > 2)
        .slice(0, 16)
        .map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
      return window.__kit.probe(points);
    });
    const idle = await page.evaluate(async () => {
      const before = window.__kit.probe().frames;
      await new Promise((r) => setTimeout(r, 300));
      return window.__kit.probe().frames - before;
    });
    const bound = (screen === "work" && preset === "liquid" ? openStage : ceilings)[theme];
    const over = (l) => (bound.max !== undefined ? l > bound.max + 0.01 : l < bound.min - 0.01);
    if (probe.mode !== "gl") errors.push(`stage: mode is ${probe.mode}, not gl`);
    if (probe.frames === 0) errors.push("stage: no frame was rendered");
    if (idle !== 0) errors.push(`stage: ${idle} frames rendered while idle`);
    if (probe.samples.length === 0 || probe.samples.every((s) => s === probe.samples[0])) errors.push("stage: the scene is blank");
    const artPlane = screen === "work" && preset !== "room";
    if (!artPlane && probe.samples.some(over)) errors.push(`stage: a scene sample passes the ${theme} ceiling`);
    if (probe.at.some((l) => Number.isNaN(l) || over(l))) errors.push(`stage: a point under text passes the ${theme} ceiling`);
  }

  const suffix = `${opts.css ? "-css" : ""}${opts.motion === "reduce" ? "-reduce" : ""}`;
  const file = join(opts.out, `${screen}-${preset}-${theme}-${size}${suffix}.png`);
  await page.screenshot({ path: file });
  await page.close();
  if (errors.length) failures.push({ hash: `${hash} (${size})`, errors });
  return file;
}

async function checkSingle(browser, failures) {
  const file = join(root, "dist-single", "index.html");
  if (!existsSync(file)) throw new Error("dist-single/index.html is missing. Run bun run build:single first.");
  const context = await browser.newContext(sizes.desktop);
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(`${pathToFileURL(file).href}#window-dark-kit`);
  await page.waitForSelector("html[data-kit-ready]", { timeout: 45000 });
  const out = join(root, "shots", "single-kit-window-dark-desktop.png");
  await page.screenshot({ path: out });
  await context.close();
  if (errors.length) failures.push({ hash: "single file", errors });
  return out;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  mkdirSync(opts.out, { recursive: true });
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const failures = [];
  const written = [];
  try {
    if (opts.single) written.push(await checkSingle(browser, failures));
    else {
      const dist = opts.dist;
      if (!existsSync(join(dist, "index.html"))) throw new Error(`${dist}/index.html is missing. Run bun run build first.`);
      const server = await serve(dist);
      const base = `http://127.0.0.1:${server.address().port}/`;
      try {
        for (const size of opts.sizes) {
          const context = await browser.newContext({ ...sizes[size], reducedMotion: opts.motion === "reduce" ? "reduce" : "no-preference" });
          for (const screen of opts.screens)
            for (const preset of opts.presets)
              for (const theme of opts.themes) written.push(await shoot(context, base, { screen, preset, theme, size }, opts, failures));
          await context.close();
        }
      } finally {
        server.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`Wrote ${written.length} screenshots to ${opts.out}.`);
  if (failures.length) {
    for (const f of failures) console.error(`${f.hash}\n  ${f.errors.join("\n  ")}`);
    console.error(`${failures.length} of ${written.length} shots had errors.`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

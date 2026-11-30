import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sizes = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

const still = (page, selector) =>
  page.waitForFunction((s) => [...document.querySelectorAll(s)].every((el) => el.getAnimations({ subtree: true }).every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity)), selector, { polling: 50 });

const checks = [
  {
    name: "the palette grows and shrinks to its results, and to its empty line",
    size: "desktop",
    async run(page) {
      const problems = [];
      await page.keyboard.press("Control+k");
      await page.waitForSelector(".kc-input");
      for (const query of ["", "q", "zzz", "li", "zzzz", "w"]) {
        await page.locator(".kc-input").fill(query);
        await page.waitForTimeout(50);
        await still(page, ".kc");
        const fit = await page.evaluate(() => {
          const kc = document.querySelector(".kc");
          const list = document.querySelector(".kc-list");
          const empty = document.querySelector(".kc-empty:not([hidden])");
          const capped = kc.offsetHeight >= 400;
          return { scrolls: !capped && list.scrollHeight > list.clientHeight + 1, cut: empty !== null && empty.getBoundingClientRect().bottom > kc.getBoundingClientRect().bottom + 1 };
        });
        if (fit.scrolls) problems.push(`"${query}": the list scrolls under the cap`);
        if (fit.cut) problems.push(`"${query}": the empty line is cut off`);
      }
      return problems;
    },
  },
];

async function main() {
  const dist = join(root, "dist");
  if (!existsSync(join(dist, "index.html"))) throw new Error("dist/index.html is missing. Run bun run build first.");
  const only = process.argv.slice(2).find((a) => a.startsWith("--only="))?.slice(7);
  const server = await serve(dist);
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  let failed = 0;
  try {
    for (const check of checks.filter((c) => !only || c.name.includes(only))) {
      const context = await browser.newContext(sizes[check.size]);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      await page.goto(`${base}#dark-kit`);
      await page.waitForSelector("html[data-kit-ready]", { timeout: 45000 });
      await page.evaluate(() => window.__kit.set({ picker: "hidden" }));
      const problems = [...(await check.run(page)), ...errors];
      await context.close();
      console.log(`${problems.length ? "fail" : "ok  "} ${check.name} (${check.size})`);
      for (const p of problems) console.log(`     ${p}`);
      if (problems.length) failed++;
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (failed) process.exit(1);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

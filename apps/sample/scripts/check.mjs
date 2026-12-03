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
  page.waitForFunction((s) => [...document.querySelectorAll(s)].every((el) => el.getAnimations({ subtree: true }).every((a) => a.playState !== "running" || a.timeline !== document.timeline || a.effect?.getComputedTiming().iterations === Infinity)), selector, { polling: 50 });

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
  {
    name: "a closing dialog lets the page take a press",
    size: "desktop",
    async run(page) {
      const trigger = page.getByRole("button", { name: "Edit Work" });
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      await page.getByRole("dialog").waitFor();
      await still(page, '[role="dialog"]');
      await page.getByRole("button", { name: "Cancel" }).click();
      const box = await trigger.boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(300);
      return (await page.locator('[role="dialog"][data-open]').count()) === 1 ? [] : ["a press on the trigger while the dialog closed did not reopen it"];
    },
  },
  ...[
    ["a closing sheet lets the page take a tap", "Release details", '[role="dialog"]'],
    ["a closing menu sheet lets the page take a tap", "Actions", '[role="menu"]'],
  ].map(([name, label, popup]) => ({
    name,
    size: "phone",
    async run(page) {
      const trigger = page.getByRole("button", { name: label, exact: true });
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      await page.locator(popup).waitFor();
      await still(page, popup);
      await page.keyboard.press("Escape");
      const box = await trigger.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(300);
      return (await page.locator(`${popup}[data-open]`).count()) === 1 ? [] : ["a tap on the trigger while the sheet closed did not reopen it"];
    },
  })),
  ...[
    ["a short menu", "button", "View options", '[role="menu"]', "short"],
    ["a long select", "combobox", "Audio language", '[role="listbox"][aria-label="Audio language"]', "long"],
    ["a confirm", "button", "Blocklist Release", '[role="dialog"]', "short"],
    ["a form", "button", "Edit Work", '[role="dialog"]', "short"],
  ].map(([kind, role, label, popup, length]) => ({
    name: `${kind} opens on a phone as a sheet that fits its content`,
    size: "phone",
    async run(page) {
      const trigger = page.getByRole(role, { name: label, exact: true });
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      await page.locator(popup).waitFor();
      await still(page, popup);
      const sheet = await page.evaluate((s) => {
        const el = document.querySelector(s).closest('[data-presentation], [data-side]');
        const scroller = el.querySelector(".k-sheet-body") ?? el;
        return { as: el.dataset.presentation ?? `${el.dataset.side} edge`, top: el.getBoundingClientRect().top, height: el.offsetHeight, cap: parseFloat(getComputedStyle(el).maxHeight), scrolls: scroller.scrollHeight > scroller.clientHeight };
      }, popup);
      const fits = length === "short" ? sheet.height < sheet.cap : sheet.height === sheet.cap && sheet.scrolls;
      return [
        ...(["sheet", "bottom edge"].includes(sheet.as) ? [] : [`it opens as ${sheet.as}, not a sheet`]),
        ...(sheet.top < 0 ? [`the sheet starts ${Math.round(-sheet.top)} px above the screen`] : []),
        ...(fits ? [] : [`the sheet is ${sheet.height} px tall against its ${sheet.cap} px cap${length === "long" ? " and should fill it and scroll" : ""}`]),
      ];
    },
  })),
  {
    name: "a select with a long value stays inside its field",
    size: "phone",
    async run(page) {
      const select = page.getByRole("combobox", { name: "Send to" });
      await select.scrollIntoViewIfNeeded();
      const over = await select.evaluate((el) => el.getBoundingClientRect().right - el.closest(".k-field").getBoundingClientRect().right);
      return over <= 0.5 ? [] : [`the select reaches ${Math.round(over)} px past its field`];
    },
  },
  {
    name: "what a sheet holds reads the room it has",
    size: "phone",
    async run(page) {
      const trigger = page.getByRole("button", { name: "Release details" });
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      await page.getByRole("dialog").waitFor();
      await still(page, '[role="dialog"]');
      const [sheet, body] = await page.evaluate(() => [".k-sheet", ".k-sheet-body"].map((s) => getComputedStyle(document.querySelector(s)).getPropertyValue("--available-height").trim()));
      return sheet !== "" && body === sheet ? [] : [`the sheet's body reads --available-height as "${body}", the sheet as "${sheet}"`];
    },
  },
  ...[
    { size: "phone", fills: "fills the screen under its field" },
    { size: "desktop", fills: "floats under its field" },
  ].map(({ size, fills }) => ({
    name: `a page's autocomplete ${fills}`,
    size,
    async run(page) {
      const field = page.getByRole("combobox", { name: "Search", exact: true });
      await field.scrollIntoViewIfNeeded();
      await field.fill("th");
      await page.getByRole("listbox").waitFor();
      await still(page, ".k-ac-list");
      const [list, screen] = await page.evaluate(() => [
        document.querySelector(".k-ac-list").getBoundingClientRect().toJSON(),
        { width: document.documentElement.clientWidth, height: innerHeight },
      ]);
      const at = await field.evaluate((el) => el.closest(".k-input-group").getBoundingClientRect().toJSON());
      const near = (a, b) => Math.abs(a - b) <= 2;
      const problems = [];
      if (size === "phone") {
        if (!near(list.left, 0) || !near(list.width, screen.width)) problems.push(`the list spans ${Math.round(list.left)} to ${Math.round(list.right)} px of ${screen.width}`);
        if (!near(list.top, at.bottom)) problems.push(`the list starts at ${Math.round(list.top)} px, the field ends at ${Math.round(at.bottom)} px`);
        if (!near(list.bottom, screen.height)) problems.push(`the list ends at ${Math.round(list.bottom)} px of ${screen.height}`);
      } else {
        if (list.top < at.bottom || list.top > at.bottom + 12) problems.push(`the list starts at ${Math.round(list.top)} px, the field ends at ${Math.round(at.bottom)} px`);
        if (!near(list.left, at.left) || list.width < at.width - 2) problems.push(`the list spans ${Math.round(list.left)} to ${Math.round(list.right)} px under a field from ${Math.round(at.left)} to ${Math.round(at.right)} px`);
      }
      return problems;
    },
  })),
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

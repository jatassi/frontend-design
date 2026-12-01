import { describe, expect, it } from "vitest";

interface Fs {
  readFileSync(path: URL, encoding: "utf8"): string;
}

const fs = (globalThis as unknown as { process: { getBuiltinModule(id: "node:fs"): Fs } }).process.getBuiltinModule("node:fs");
const sheets = Object.keys(import.meta.glob("/src/**/*.css")).map((path) => fs.readFileSync(new URL(`.${path.slice("/src".length)}`, import.meta.url), "utf8"));

// --faint misses 4.5:1 on panels and floats, so it colours only icons and decorative marks, never words.
const nonText = [".k-collapse-chevron", ".k-input-end", ".k-input-icon", ".k-select-chevron", ".k-topbar-search-icon", ".kc-field", ".nr-sep"];

function faintColored(css: string): string[] {
  const out: string[] = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (/(?:^|[;\s])color:\s*var\(--faint\)/.test(m[2] ?? "")) out.push((m[1] ?? "").trim());
  }
  return out;
}

describe("--faint", () => {
  it("finds the kit stylesheets", () => {
    expect(sheets.length).toBeGreaterThan(10);
  });

  it("colours no text", () => {
    expect(sheets.flatMap(faintColored).sort()).toEqual(nonText);
  });

  it.each([
    ["a text colour", ".a { color: var(--faint); }", [".a"]],
    ["a nested rule", "@layer kit {\n  .a .b {\n    padding: 0;\n    color: var(--faint);\n  }\n}", [".a .b"]],
    ["a decoration colour", ".a { text-decoration-color: var(--faint); }", []],
    ["a stroke", ".a { stroke: var(--faint); }", []],
    ["a commented-out rule", "/* .a { color: var(--faint); } */", []],
  ])("reads %s", (_, css, selectors) => {
    expect(faintColored(css)).toEqual(selectors);
  });
});

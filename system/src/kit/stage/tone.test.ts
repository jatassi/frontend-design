import { describe, expect, it } from "vitest";
import { mulberry32 } from "../artwork/noise";
import { linearToLab } from "../palette/oklab";
import { colourReaches, glassReaches, themes, variants } from "../variant";
import { boundFor, glassAlpha, mutedInk, surfaceTones, textRoles, toneMap, worstContrast, type Bound, type Region } from "./tone";

const regions: readonly Region[] = ["ground", "glass", "stage", "scrim"];

describe("toneMap", () => {
  it("always lands inside the bound, the chroma cap and the sRGB gamut", () => {
    const rand = mulberry32(7);
    const misses: string[] = [];
    for (let i = 0; i < 4000; i++) {
      const theme = themes[i % 2] ?? "dark";
      const bound: Bound = boundFor(theme, regions[Math.floor(rand() * regions.length)] ?? "ground");
      const cap = rand() * 0.2;
      const scale = rand() < 0.2 ? 8 : 1;
      const out = toneMap([rand() * scale, rand() * scale, rand() * rand() * scale], bound, cap);
      const lab = linearToLab(...out);
      const c = Math.hypot(lab.a, lab.b);
      const inside = bound.kind === "ceiling" ? lab.l <= bound.at + 1e-3 : lab.l >= bound.at - 1e-3;
      if (!inside || c > cap + 1e-3 || out.some((v) => v < 0 || v > 1)) misses.push(`${out.join(",")} for ${bound.kind} ${bound.at}, cap ${cap}`);
    }
    expect(misses).toEqual([]);
  });

  it("leaves values under the knee alone", () => {
    const rand = mulberry32(11);
    for (let i = 0; i < 500; i++) {
      const l = 0.1 + rand() * 0.15;
      const y = l ** 3;
      const out = toneMap([y, y, y], boundFor("dark", "ground"), 0.06);
      expect(linearToLab(...out).l).toBeCloseTo(l, 4);
    }
  });
});

describe("worstContrast", () => {
  const presetsRolesThemes = variants.flatMap((v) => themes.flatMap((theme) => textRoles.map((role) => [v.name, theme, role, v] as const)));

  it.each(presetsRolesThemes)("%s %s %s keeps muted text at 4.5:1", (_name, theme, role, v) => {
    expect(worstContrast(role, v, theme)).toBeGreaterThanOrEqual(4.5);
  });

  it("holds for every mix of the two axes", () => {
    const low = colourReaches.flatMap((colour) =>
      glassReaches.flatMap((glass) =>
        themes.flatMap((theme) => textRoles.filter((role) => worstContrast(role, { colour, glass }, theme) < 4.5).map((role) => `${colour}/${glass}/${theme}/${role}`)),
      ),
    );
    expect(low).toEqual([]);
  });
});

interface Fs {
  readFileSync(path: URL, encoding: "utf8"): string;
}

const fs = (globalThis as unknown as { process: { getBuiltinModule(id: "node:fs"): Fs } }).process.getBuiltinModule("node:fs");
const read = (rel: string): string => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
const tokensCss = read("../css/tokens.css");
const materialsCss = read("../css/materials.css");

function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`No ${selector} block.`);
  return css.slice(start, css.indexOf("}", start));
}

const number = (src: string, name: string): number => {
  const m = new RegExp(`${name}:\\s*(?:oklch\\()?([\\d.]+)`).exec(src);
  if (!m?.[1]) throw new Error(`No ${name}.`);
  return Number(m[1]);
};

describe("the CSS mirror", () => {
  it("matches the surface and ink tokens", () => {
    for (const theme of themes) {
      const src = block(tokensCss, `:root[data-theme="${theme}"]`);
      for (const [name, l] of Object.entries(surfaceTones[theme])) expect([name, number(src, `--${name}`)]).toEqual([name, l]);
      expect(number(src, "--muted")).toBe(mutedInk[theme]);
    }
  });

  it("matches the glass alphas", () => {
    for (const glass of glassReaches) {
      const src = block(materialsCss, `:root[data-glass="${glass}"]`);
      const a = glassAlpha[glass];
      expect([number(src, "--glass-alpha"), number(src, "--glass-alpha-panel"), number(src, "--glass-alpha-tray"), number(src, "--glass-alpha-stage")]).toEqual([
        a.alpha, a.panel, a.tray, a.stage,
      ]);
    }
  });
});

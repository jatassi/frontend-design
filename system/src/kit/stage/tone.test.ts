import { describe, expect, it } from "vitest";
import { mulberry32 } from "../artwork/noise";
import { frosts, themes, tints } from "../look";
import { linearToLab, toGamma } from "../palette/oklab";
import { boundFor, frostSpecs, lifted, liftFor, mutedInk, surfaceTones, textSurfaces, tintShare, toneMap, veils, worstContrast } from "./tone";

describe("toneMap", () => {
  it("always lands inside the bound, the chroma cap and the sRGB gamut", () => {
    const rand = mulberry32(7);
    const misses: string[] = [];
    for (let i = 0; i < 4000; i++) {
      const bound = boundFor(themes[i % 2] ?? "dark");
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
      const out = toneMap([y, y, y], boundFor("dark"), 0.06);
      expect(linearToLab(...out).l).toBeCloseTo(l, 4);
    }
  });
});

describe("worstContrast", () => {
  it("keeps muted text at 4.5:1 on every surface, theme, tint and frost, with transparency full or reduced", () => {
    const low = themes.flatMap((theme) =>
      tints.flatMap((tint) =>
        frosts.flatMap((frost) =>
          [false, true].flatMap((reduceTransparency) =>
            textSurfaces
              .filter((surface) => worstContrast(surface, theme, { tint, frost, reduceTransparency }) < 4.5)
              .map((surface) => `${theme}/${tint}/${frost}/${reduceTransparency ? "reduced" : "full"}/${surface}`),
          ),
        ),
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

const overlay = (src: string, name: string): { ink: number; alpha: number } => {
  const m = new RegExp(`${name}:\\s*oklch\\(([\\d.]+) 0 0 / ([\\d.]+)\\)`).exec(src);
  if (!m?.[1] || !m[2]) throw new Error(`No ${name}.`);
  return { ink: Number(m[1]), alpha: Number(m[2]) };
};

const themeBlock = (theme: string): string => block(tokensCss, `:root[data-theme="${theme}"]`);
const grey = (l: number): number => toGamma(l ** 3);

describe("the CSS mirror", () => {
  it("matches the surface and ink tokens", () => {
    for (const theme of themes) {
      const src = themeBlock(theme);
      for (const [name, l] of Object.entries(surfaceTones[theme])) expect([name, number(src, `--${name}`)]).toEqual([name, l]);
      expect(number(src, "--muted")).toBe(mutedInk[theme]);
    }
  });

  it("lifts the panel to the band and content tones", () => {
    for (const theme of themes)
      for (const tone of ["band", "content"] as const) {
        const css = overlay(themeBlock(theme), `--lift-${tone}`);
        const lift = { ink: css.ink === 1 ? (1 as const) : (0 as const), alpha: css.alpha };
        expect([theme, tone, lift.alpha]).toEqual([theme, tone, expect.closeTo(liftFor(theme, tone).alpha, 3)]);
        expect([theme, tone, lifted(lift, grey(surfaceTones[theme].panel))]).toEqual([theme, tone, expect.closeTo(grey(surfaceTones[theme][tone]), 3)]);
      }
  });

  it("matches the tint shares", () => {
    for (const tint of tints) {
      const selector = tint === "faint" ? ':root,\n  [data-tint="faint"]' : `[data-tint="${tint}"]`;
      expect([tint, number(block(materialsCss, selector), "--tint")]).toEqual([tint, tintShare[tint]]);
    }
  });

  it("matches the frost levels and their veils", () => {
    const selectors: Readonly<Record<string, string>> = {
      "dark/clear": ':root,\n  [data-frost="clear"]',
      "dark/dense": '[data-frost="dense"]',
      "dark/clearer": '[data-frost="clearer"]',
      "light/clear": ':root[data-theme="light"],\n  :root[data-theme="light"] [data-frost="clear"]',
      "light/dense": ':root[data-theme="light"][data-frost="dense"],\n  :root[data-theme="light"] [data-frost="dense"]',
      "light/clearer": ':root[data-theme="light"][data-frost="clearer"],\n  :root[data-theme="light"] [data-frost="clearer"]',
    };
    for (const frost of frosts) {
      const src = block(materialsCss, selectors[`dark/${frost}`] ?? "");
      const spec = frostSpecs[frost];
      expect([frost, number(src, "--frost-alpha"), number(src, "--frost-blur"), number(src, "--frost-saturate")]).toEqual([frost, spec.alpha, spec.blur, spec.saturate]);
      for (const theme of themes) {
        const veil = block(materialsCss, selectors[`${theme}/${frost}`] ?? "");
        expect([theme, frost, number(veil, "--veil-contrast"), number(veil, "--veil-brightness")]).toEqual([theme, frost, veils[theme][frost].contrast, veils[theme][frost].brightness]);
      }
    }
  });
});

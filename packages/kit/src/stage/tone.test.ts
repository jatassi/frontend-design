import { describe, expect, it } from "vitest";
import { mulberry32 } from "../artwork/noise";
import { themes } from "../look";
import { linearToLab, toGamma } from "../palette/oklab";
import { badSolid, boundFor, contrast, frostSpec, lifted, liftFor, mutedInk, onBad, statusText, statusTint, statusTones, surfaceTones, textSurfaces, tintShare, toneMap, veils, worstContrast } from "./tone";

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
  it("keeps muted text at 4.5:1 on every surface and theme, with transparency full or reduced", () => {
    const low = themes.flatMap((theme) =>
      [false, true].flatMap((reduceTransparency) =>
        textSurfaces
          .filter((surface) => worstContrast(surface, theme, reduceTransparency) < 4.5)
          .map((surface) => `${theme}/${reduceTransparency ? "reduced" : "full"}/${surface}`),
      ),
    );
    expect(low).toEqual([]);
  });

  it("keeps status text at 4.5:1 on every surface and theme, on its tint or without it", () => {
    const low = themes.flatMap((theme) =>
      statusTones.flatMap((tone) =>
        [false, true].flatMap((reduceTransparency) =>
          [undefined, statusTint[theme][tone]].flatMap((tint) =>
            textSurfaces
              .filter((surface) => worstContrast(surface, theme, reduceTransparency, statusText[theme][tone], tint) < 4.5)
              .map((surface) => `${theme}/${tone}/${tint ? "tint" : "bare"}/${reduceTransparency ? "reduced" : "full"}/${surface}`),
          ),
        ),
      ),
    );
    expect(low).toEqual([]);
  });

  it("keeps text on the solid danger fill at 4.5:1", () => {
    expect(themes.filter((theme) => contrast(onBad, badSolid[theme]) < 4.5)).toEqual([]);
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

const colour = (src: string, name: string): { l: number; c: number; h: number; alpha?: number } => {
  const m = new RegExp(`${name}:\\s*oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)(?: / ([\\d.]+))?\\)`).exec(src);
  if (!m?.[1] || !m[2] || !m[3]) throw new Error(`No ${name}.`);
  const lch = { l: Number(m[1]), c: Number(m[2]), h: Number(m[3]) };
  return m[4] ? { ...lch, alpha: Number(m[4]) } : lch;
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

  it("matches the status text, tints and the solid danger fill", () => {
    for (const theme of themes) {
      const src = themeBlock(theme);
      for (const tone of statusTones) {
        expect([theme, tone, colour(src, `--${tone}-text`)]).toEqual([theme, tone, statusText[theme][tone]]);
        expect([theme, tone, colour(src, `--${tone}-t`)]).toEqual([theme, tone, statusTint[theme][tone]]);
      }
      expect([theme, colour(src, "--bad-solid"), colour(src, "--on-bad")]).toEqual([theme, badSolid[theme], onBad]);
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

  it("matches the tint, the frost and its veils", () => {
    const root = block(materialsCss, ":root");
    expect(number(root, "--tint")).toBe(tintShare);
    expect([number(root, "--frost-alpha"), number(root, "--frost-blur"), number(root, "--frost-saturate")]).toEqual([frostSpec.alpha, frostSpec.blur, frostSpec.saturate]);
    const veilBlocks: Readonly<Record<string, string>> = { dark: root, light: block(materialsCss, ':root[data-theme="light"]') };
    for (const theme of themes) {
      const src = veilBlocks[theme] ?? "";
      expect([theme, number(src, "--veil-contrast"), number(src, "--veil-brightness")]).toEqual([theme, veils[theme].contrast, veils[theme].brightness]);
    }
  });
});

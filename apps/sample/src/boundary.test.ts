import { describe, expect, it } from "vitest";

const sources = import.meta.glob<string>("/src/**/*.{ts,tsx,css}", { query: "?raw", import: "default", eager: true });
const kitExports = Object.values(import.meta.glob<Record<string, unknown>>("../../../packages/kit/package.json", { import: "exports", eager: true }));
const entries = new Set(kitExports.flatMap((e) => Object.keys(e)).map((key) => key.replace(/^\./, "@jatassi/kit")));

function specifiers(source: string): string[] {
  const patterns = [
    /\b(?:import|export)\s[^"';]*?\sfrom\s*["']([^"']+)["']/g,
    /\bimport\s*["']([^"']+)["']/g,
    /\bimport\(\s*["']([^"']+)["']\s*\)/g,
    /@import\s+(?:url\()?["']([^"']+)["']/g,
  ];
  return [...new Set(patterns.flatMap((re) => [...source.matchAll(re)].flatMap((m) => (m[1] ? [m[1]] : []))))];
}

function violations(files: Record<string, string>): string[] {
  return Object.entries(files).flatMap(([path, source]) =>
    specifiers(source)
      .filter((spec) => (spec.startsWith("@jatassi/kit") && !entries.has(spec)) || /(^|\/)packages\//.test(spec))
      .map((spec) => `${path} imports ${spec}`),
  );
}

describe("sample import boundary", () => {
  it("finds the sample sources and the kit entries", () => {
    expect(Object.keys(sources).length).toBeGreaterThan(10);
    expect(entries.size).toBeGreaterThan(0);
  });

  it("reaches the kit only through its declared entries", () => {
    expect(violations(sources)).toEqual([]);
  });

  it.each([
    ["the kit root", 'import { Button } from "@jatassi/kit";', true],
    ["the features entry", 'import { Poster } from "@jatassi/kit/features";', true],
    ["the stage entry", 'import type { Field } from "@jatassi/kit/stage";', true],
    ["the stylesheet", 'import "@jatassi/kit/styles.css";', true],
    ["a kit module by deep path", 'import { fbm1 } from "@jatassi/kit/artwork/noise";', false],
    ["the kit source by deep path", 'import { x } from "@jatassi/kit/src/stage/tone";', false],
    ["the kit source by relative path", 'import { x } from "../../../packages/kit/src";', false],
    ["kit CSS by relative path", '@import "../../packages/kit/src/css/base.css";', false],
    ["a sibling sample module", 'import { y } from "./world";', true],
  ] as const)("judges %s", (_name, source, ok) => {
    expect(violations({ "/src/x.ts": source })).toHaveLength(ok ? 0 : 1);
  });
});

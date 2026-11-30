import { describe, expect, it } from "vitest";

const sources = import.meta.glob<string>("/src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true });

const allowedBare = [/^react(\/|$)/, /^react-dom(\/|$)/, /^@ui-sdk\//, /^skullet(\/|$)/];
const allowedInTests = [/^vitest$/];

function specifiers(source: string): string[] {
  const found = new Set<string>();
  const patterns = [
    /\b(?:import|export)\s[^"';]*?\sfrom\s*["']([^"']+)["']/g,
    /^\s*import\s*["']([^"']+)["']/gm,
    /\bimport\(\s*["']([^"']+)["']\s*\)/g,
    /@import\s+(?:url\()?["']([^"']+)["']/g,
  ];
  for (const re of patterns) for (const m of source.matchAll(re)) if (m[1]) found.add(m[1]);
  return [...found];
}

function resolve(from: string, spec: string): string {
  const parts = from.split("/").slice(0, -1);
  for (const seg of spec.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== ".") parts.push(seg);
  }
  return parts.join("/");
}

function violations(files: Record<string, string>): string[] {
  const out: string[] = [];
  for (const [path, source] of Object.entries(files)) {
    const isTest = /\.test\.tsx?$/.test(path);
    for (const spec of specifiers(source)) {
      const ok = spec.startsWith(".")
        ? resolve(path, spec).startsWith("/src/")
        : spec.startsWith("/src/") || allowedBare.some((re) => re.test(spec)) || (isTest && allowedInTests.some((re) => re.test(spec)));
      if (!ok) out.push(`${path} imports ${spec}`);
    }
  }
  return out;
}

describe("kit import boundary", () => {
  it("finds the kit sources", () => {
    expect(Object.keys(sources).length).toBeGreaterThan(10);
  });

  it("imports only react, @ui-sdk and itself", () => {
    expect(violations(sources)).toEqual([]);
  });

  it.each([
    ["a relative import into the sample", 'import { x } from "../../../../apps/sample/src/world";', false],
    ["a type import into the sample", 'import type { World } from "../../../../apps/sample/src/world/types";', false],
    ["a side-effect import of sample CSS", 'import "../../../../apps/sample/src/app.css";', false],
    ["a CSS import of sample styles", '@import "../../../../apps/sample/src/shell/shell.css";', false],
    ["an absolute import outside the kit", 'export { y } from "/apps/sample/src/harness/store";', false],
    ["a third-party package", 'import x from "left-pad";', false],
    ["a sibling kit module", 'import { y } from "./palette/palette";', true],
    ["a UI SDK entry", 'import { Menu } from "@ui-sdk/react/menu";', true],
    ["React", 'import { useState } from "react";', true],
  ] as const)("judges %s", (_name, source, ok) => {
    expect(violations({ "/src/stage/x.ts": source })).toHaveLength(ok ? 0 : 1);
  });
});

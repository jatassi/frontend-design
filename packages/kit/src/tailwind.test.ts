import { describe, expect, it } from "vitest";
import tokenSheet from "./css/tokens.css?raw";
import entry from "./tailwind.css?raw";

const tokens = [...new Set([...tokenSheet.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]))];
const mapped = new Set([...entry.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]));
const themeKeys = [...entry.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]);

const durations = /^--t-/;
const unmapped = new Set(["--press-scale", "--icon-stroke"]);

describe("the Tailwind entry", () => {
  it("maps every token that has a Tailwind namespace", () => {
    expect(tokens.filter((t) => t !== undefined && !mapped.has(t) && !durations.test(t) && !unmapped.has(t))).toEqual([]);
  });

  it("never redefines a kit token", () => {
    expect(themeKeys.filter((k) => tokens.includes(k))).toEqual([]);
  });
});

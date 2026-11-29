import { describe, expect, it } from "vitest";
import { colourReaches, glassReaches, themes } from "../../kit";
import { screenIds } from "../screens/meta";
import { encodeHash, parseHash, type Place } from "./hash";

const base: Place = { colour: "ground", glass: "floats", theme: "dark", screen: "home" };

describe("parseHash", () => {
  it.each([
    ["a preset, theme and screen", "#window-light-work", { colour: "glass", glass: "chrome", theme: "light", screen: "work" }],
    ["tokens in any order", "#kit-liquid", { colour: "spill", glass: "all", screen: "kit" }],
    ["upper case", "#ROOM-LIGHT", { theme: "light" }],
    ["unknown tokens", "#window-phone-zzz", { colour: "glass", glass: "chrome" }],
    ["a mixed look", "#cglass-gfloats-nodes", { colour: "glass", glass: "floats", screen: "nodes" }],
    ["one axis over a preset", "#window-gall", { colour: "glass", glass: "all" }],
    ["an empty hash", "", {}],
    ["a bare #", "#", {}],
    ["the last of two themes", "#light-dark", {}],
  ] as const)("reads %s", (_name, hash, change) => {
    expect(parseHash(hash, base)).toEqual({ ...base, ...change });
  });
});

describe("encodeHash", () => {
  it.each([
    [{ colour: "glass", glass: "chrome", theme: "light", screen: "work" }, "window-light-work"],
    [{ colour: "ground", glass: "floats", theme: "dark", screen: "home" }, "room-dark-home"],
    [{ colour: "light", glass: "floats", theme: "dark", screen: "kit" }, "clight-gfloats-dark-kit"],
  ] as const)("writes %j as %s", (place, hash) => {
    expect(encodeHash(place)).toBe(hash);
  });

  it("round-trips every place and stays a plain name", () => {
    for (const colour of colourReaches)
      for (const glass of glassReaches)
        for (const theme of themes)
          for (const screen of screenIds) {
            const place = { colour, glass, theme, screen };
            const hash = encodeHash(place);
            expect(hash).toMatch(/^[a-z]+(-[a-z]+)*$/);
            expect(parseHash(`#${hash}`, base)).toEqual(place);
          }
  });
});

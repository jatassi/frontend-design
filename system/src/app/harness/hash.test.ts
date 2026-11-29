import { describe, expect, it } from "vitest";
import { themes } from "../../kit";
import { screenIds } from "../screens/meta";
import { encodeHash, parseHash, type Place } from "./hash";

const base: Place = { theme: "dark", screen: "home" };

describe("parseHash", () => {
  it.each([
    ["a theme and screen", "#light-work", { theme: "light", screen: "work" }],
    ["tokens in any order", "#kit-light", { theme: "light", screen: "kit" }],
    ["upper case", "#LIGHT", { theme: "light" }],
    ["unknown tokens, old variant names among them", "#window-phone-zzz", {}],
    ["an old three-part hash", "#room-light-nodes", { theme: "light", screen: "nodes" }],
    ["an empty hash", "", {}],
    ["a bare #", "#", {}],
    ["the last of two themes", "#light-dark", {}],
  ] as const)("reads %s", (_name, hash, change) => {
    expect(parseHash(hash, base)).toEqual({ ...base, ...change });
  });
});

describe("encodeHash", () => {
  it("writes theme then screen", () => {
    expect(encodeHash({ theme: "dark", screen: "work" })).toBe("dark-work");
  });

  it("round-trips every place and stays a plain name", () => {
    for (const theme of themes)
      for (const screen of screenIds) {
        const place = { theme, screen };
        const hash = encodeHash(place);
        expect(hash).toMatch(/^[a-z]+(-[a-z]+)*$/);
        expect(parseHash(`#${hash}`, base)).toEqual(place);
      }
  });
});

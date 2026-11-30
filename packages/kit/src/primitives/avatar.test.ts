import { describe, expect, it } from "vitest";
import { initials } from "./avatar";

describe("initials", () => {
  it.each([
    ["Maya Chen", "MC"],
    ["maya", "MA"],
    ["Omar al Haddad", "OH"],
    ["  Lena   Brandt ", "LB"],
    ["J", "J"],
    ["", ""],
  ])("%j reads %j", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

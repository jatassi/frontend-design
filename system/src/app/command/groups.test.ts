import { describe, expect, test } from "vitest";
import { searchPalette } from "../../kit/features/command";
import { seconds, worldAt } from "../world";
import { paletteGroups, type PaletteInput } from "./groups";

const input: PaletteInput = { works: worldAt(seconds(0), []).works, screen: "home", colour: "spill", glass: "all", theme: "dark" };
const palette = paletteGroups(input);
const search = (q: string): { group: string; labels: string[] }[] =>
  searchPalette(palette.groups, palette.suggestions, q).map((g) => ({ group: g.label, labels: g.items.map((i) => i.label) }));
const flat = (q: string): string[] => search(q).flatMap((g) => g.labels);

describe("palette search", () => {
  test.each([
    { query: "low", first: "Low Tide Country", why: "label prefix" },
    { query: "LIQ", first: "Liquid", why: "case-folded prefix" },
    { query: "orbit", first: "The Long Orbit", why: "word prefix" },
    { query: "long orb", first: "The Long Orbit", why: "every token prefixes a word" },
    { query: "lib", first: "Library", why: "screen by prefix" },
    { query: "failed", first: "North of Ember", why: "state keyword" },
    { query: "light", first: "Light theme", why: "theme by prefix" },
    { query: "hrbr", first: "Harbour Weather", why: "letters in order" },
    { query: "rewind", first: "Replay the story", why: "keyword" },
  ])("$query finds $first first ($why)", ({ query, first }) => {
    expect(flat(query)[0]).toBe(first);
  });

  test("a query with no match leaves nothing", () => {
    expect(search("zzzq")).toEqual([]);
  });

  test("groups rank by their best match, items by score then source order", () => {
    expect(search("the")).toEqual([
      { group: "Works", labels: ["The Long Orbit", "The Ninth Lamp", "The Drowned Choir", "Harbour Weather"] },
      { group: "Appearance", labels: ["Dark theme", "Light theme"] },
      { group: "Story", labels: ["Replay the story"] },
    ]);
  });

  test("an empty query shows suggestions, with active Works failed first", () => {
    expect(search("  ")).toEqual([
      { group: "Go to", labels: ["Home", "Library", "Nodes", "Kit"] },
      { group: "Active", labels: ["North of Ember", "Low Tide Country", "The Long Orbit", "Glasswater"] },
      { group: "Appearance", labels: ["Room", "Window", "Liquid", "Dark theme", "Light theme"] },
      { group: "Story", labels: ["Replay the story"] },
    ]);
  });
});

describe("palette mapping", () => {
  const items = palette.groups.flatMap((g) => g.items);

  test("every Work is a command, and every item runs one", () => {
    expect(items.filter((i) => i.id.startsWith("work:"))).toHaveLength(input.works.length);
    for (const item of items) expect(palette.commands.has(item.id)).toBe(true);
  });

  test("the current screen, variant and theme are marked", () => {
    expect(items.filter((i) => i.current).map((i) => i.label)).toEqual(["Home", "Liquid", "Dark theme"]);
  });
});

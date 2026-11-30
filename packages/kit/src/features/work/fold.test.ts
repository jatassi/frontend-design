import { describe, expect, it } from "vitest";
import { fold } from "./fold";
import type { CellStatus, StripCell } from "./types";

const code: Record<string, CellStatus> = { m: "met", x: "missing", d: "downloading", f: "failed", u: "unreleased" };

function cells(pattern: string): StripCell[] {
  return [...pattern].map((ch, i) => ({
    key: String(i),
    code: `E${i + 1}`,
    status: code[ch.toLowerCase()] ?? "met",
    word: "",
    monitored: ch === ch.toLowerCase(),
    ...(ch === "d" ? { progress: 0.5 } : {}),
  }));
}

const letter = Object.fromEntries(Object.entries(code).map(([k, v]) => [v, k]));

const shape = (pattern: string): string =>
  fold(cells(pattern))
    .map((s) => (s.cells.length > 1 ? `[${s.cells.length}${letter[s.status]}]` : letter[s.status]))
    .join("");

describe("fold", () => {
  it.each([
    ["24 or fewer episodes never fold", "mmmmmmmmmmmmmmmmmmmmxxxx", "mmmmmmmmmmmmmmmmmmmmxxxx"],
    ["runs of four or more fold", "mmmmmmmmmmmmmmmmmmmmxxxxf", "[20m][4x]f"],
    ["runs under four stay apart", "mmmmmmmmmmmmmmmmmmmmmxxxf", "[21m]xxxf"],
    ["a monitored change breaks a run", "mmmmmmmmmmmmMMMMmmmmmmmmmm", "[12m][4m][10m]"],
    ["cells with progress never fold", "mmmmmmmmmmmmmmmmmmmmmmdddd", "[22m]dddd"],
  ])("%s", (_, pattern, expected) => {
    expect(shape(pattern)).toBe(expected);
  });

  it("keeps every cell once, in order", () => {
    const input = cells("mmmmmmmmxxxxxxmmfmmmmmmmmmmuuuuuu");
    expect(fold(input).flatMap((s) => s.cells)).toEqual(input);
  });
});

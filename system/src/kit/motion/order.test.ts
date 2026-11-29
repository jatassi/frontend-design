import { describe, expect, it } from "vitest";
import { stableKeys } from "./order";

const cases: readonly { name: string; before: string; after: string; moves: number }[] = [
  { name: "no change", before: "abcde", after: "abcde", moves: 0 },
  { name: "one item to the top", before: "abcde", after: "eabcd", moves: 1 },
  { name: "one item to the end", before: "abcde", after: "bcdea", moves: 1 },
  { name: "a removal moves nothing", before: "abcde", after: "abde", moves: 0 },
  { name: "an arrival moves nothing", before: "abcd", after: "abxcd", moves: 0 },
  { name: "a swap of neighbours moves one", before: "abcd", after: "acbd", moves: 1 },
  { name: "a reversal keeps one still", before: "abcd", after: "dcba", moves: 3 },
];

describe("stableKeys", () => {
  it.each(cases)("$name", ({ before, after, moves }) => {
    const stable = stableKeys([...before], [...after]);
    const common = [...after].filter((k) => before.includes(k));
    expect(common.filter((k) => !stable.has(k))).toHaveLength(moves);
  });

  it("keeps the longest run that is already in order", () => {
    let seed = 7;
    const rand = (): number => ((seed = (seed * 48271) % 2147483647) / 2147483647);
    for (let n = 0; n < 200; n++) {
      const before = [..."abcdefghij"].filter(() => rand() > 0.2);
      const after = [...before].sort(() => rand() - 0.5);
      const stable = [...stableKeys(before, after)];
      const inAfter = after.filter((k) => stable.includes(k));
      const ranks = inAfter.map((k) => before.indexOf(k));
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
      expect(stable.length).toBe(longestIncreasing(after.map((k) => before.indexOf(k))));
    }
  });
});

function longestIncreasing(seq: readonly number[]): number {
  const best = seq.map(() => 1);
  for (let i = 0; i < seq.length; i++)
    for (let j = 0; j < i; j++) if ((seq[j] ?? 0) < (seq[i] ?? 0)) best[i] = Math.max(best[i] ?? 1, (best[j] ?? 1) + 1);
  return Math.max(0, ...best);
}

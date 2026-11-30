export function stableKeys(before: readonly string[], after: readonly string[]): Set<string> {
  const rank = new Map(before.map((k, i) => [k, i]));
  const common = after.filter((k) => rank.has(k));
  const seq = common.map((k) => rank.get(k) ?? 0);
  const tails: number[] = [];
  const parent: number[] = new Array<number>(seq.length).fill(-1);
  for (let i = 0; i < seq.length; i++) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((seq[tails[mid] ?? 0] ?? 0) < (seq[i] ?? 0)) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0) parent[i] = tails[lo - 1] ?? -1;
    tails[lo] = i;
  }
  const stable = new Set<string>();
  for (let i = tails[tails.length - 1] ?? -1; i >= 0; i = parent[i] ?? -1) stable.add(common[i] ?? "");
  return stable;
}

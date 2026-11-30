import { useCallback, useState } from "react";

export interface Present<T> {
  item: T;
  leaving: boolean;
}

interface Held<T> {
  items: readonly T[];
  leaving: readonly { item: T; at: number }[];
}

export function usePresence<T>(items: readonly T[], keyOf: (item: T) => string): [readonly Present<T>[], (key: string) => void] {
  const [held, setHeld] = useState<Held<T>>({ items, leaving: [] });
  let current = held;
  if (held.items !== items) {
    const keys = new Set(items.map(keyOf));
    const departed = held.items.flatMap((item, at) => (keys.has(keyOf(item)) ? [] : [{ item, at }]));
    const still = held.leaving.filter((l) => !keys.has(keyOf(l.item)) && !departed.some((d) => keyOf(d.item) === keyOf(l.item)));
    current = { items, leaving: [...still, ...departed] };
    setHeld(current);
  }
  const gone = useCallback((key: string) => setHeld((h) => ({ ...h, leaving: h.leaving.filter((l) => keyOf(l.item) !== key) })), [keyOf]);
  const out: Present<T>[] = current.items.map((item) => ({ item, leaving: false }));
  for (const l of [...current.leaving].sort((a, b) => a.at - b.at)) out.splice(Math.min(l.at, out.length), 0, { item: l.item, leaving: true });
  return [out, gone];
}

import type { PaletteGroup, PaletteItem } from "./types";

const fold = (s: string): string => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const words = (s: string): string[] => s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);

function spanFrom(text: string, letters: string, start: number): number | null {
  let at = start;
  for (const ch of letters) {
    const found = text.indexOf(ch, at);
    if (found < 0) return null;
    at = found + 1;
  }
  return at - start;
}

function wordStartSpan(text: string, query: string): number | null {
  const letters = query.replace(/ /g, "");
  let best: number | null = null;
  for (let i = 0; i < text.length; i++) {
    const startsWord = i === 0 || !/[\p{L}\p{N}]/u.test(text[i - 1] ?? "");
    if (!startsWord || text[i] !== letters[0]) continue;
    const span = spanFrom(text, letters, i);
    if (span !== null && (best === null || span < best)) best = span;
  }
  return best;
}

function textScore(raw: string, query: string): number {
  const text = fold(raw);
  if (text === query) return 1000;
  if (text.startsWith(query)) return 900;
  const parts = words(text);
  if (parts.some((w) => w.startsWith(query))) return 800;
  const tokens = words(query);
  if (tokens.length > 1 && tokens.every((t) => parts.some((w) => w.startsWith(t)))) return 700;
  if (text.includes(query)) return 600;
  const span = wordStartSpan(text, query);
  if (span === null) return 0;
  return Math.max(100, 400 - (span - query.replace(/ /g, "").length) * 20);
}

export function itemScore(item: PaletteItem, rawQuery: string): number {
  const query = fold(rawQuery);
  if (!query) return 1;
  const label = textScore(item.label, query);
  const keyword = Math.max(0, ...(item.keywords ?? []).map((k) => textScore(k, query))) * 0.5;
  return Math.max(label, keyword);
}

interface Scored<T> {
  value: T;
  score: number;
  order: number;
}

const byScore = <T>(a: Scored<T>, b: Scored<T>): number => b.score - a.score || a.order - b.order;

export function searchPalette(groups: readonly PaletteGroup[], suggestions: readonly PaletteGroup[], query: string): PaletteGroup[] {
  if (!fold(query)) return suggestions.filter((g) => g.items.length > 0);
  return groups
    .map((group, order) => {
      const items = group.items
        .map((value, i) => ({ value, score: itemScore(value, query), order: i }))
        .filter((s) => s.score > 0)
        .sort(byScore);
      return { value: { ...group, items: items.map((s) => s.value) }, score: items[0]?.score ?? 0, order };
    })
    .filter((g) => g.score > 0)
    .sort(byScore)
    .map((g) => g.value);
}

export const firstItem = (groups: readonly PaletteGroup[]): PaletteItem | null => groups[0]?.items[0] ?? null;

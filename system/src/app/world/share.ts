const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

// Returns `prev` wherever `next` is deep-equal to it, so unchanged parts keep their identity across ticks.
export function share<T>(prev: T, next: T): T {
  return shareAny(prev, next) as T;
}

function shareAny(prev: unknown, next: unknown): unknown {
  if (Object.is(prev, next)) return prev;
  if (Array.isArray(prev) && Array.isArray(next)) {
    let same = prev.length === next.length;
    const out = next.map((v: unknown, i) => {
      const s = shareAny(prev[i], v);
      if (s !== prev[i]) same = false;
      return s;
    });
    return same ? prev : out;
  }
  if (isRecord(prev) && isRecord(next)) {
    const keys = Object.keys(next);
    let same = keys.length === Object.keys(prev).length;
    const out: Record<string, unknown> = {};
    for (const k of keys) {
      const s = shareAny(prev[k], next[k]);
      if (!(k in prev) || s !== prev[k]) same = false;
      out[k] = s;
    }
    return same ? prev : out;
  }
  return next;
}

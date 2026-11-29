function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const noise = (id: string, second: number): number => mulberry32(hash(id) ^ Math.imul(second | 0, 0x9e3779b1))();

export interface Curve {
  p: number;
  slope: number;
}

// Progress over a phase of `duration` seconds, with a jittered rate per whole second, so the shown rate matches the bar.
export function curve(id: string, duration: number, u: number): Curve {
  const n = Math.max(1, Math.ceil(duration));
  const weight = (j: number): number => 0.75 + 0.5 * noise(id, j);
  const span = (j: number): number => Math.min(1, duration - j);
  let total = 0;
  for (let j = 0; j < n; j++) total += weight(j) * span(j);
  const clamped = Math.min(Math.max(u, 0), duration);
  const i = Math.min(n - 1, Math.floor(clamped));
  let before = 0;
  for (let j = 0; j < i; j++) before += weight(j) * span(j);
  const w = weight(i);
  return { p: Math.min(1, (before + w * (clamped - i)) / total), slope: w / total };
}

import { rgba, type Frame } from "./frame";
import { paintLayer } from "./layers";
import { hash2, mulberry32 } from "./noise";
import type { ArtKind, ArtRecipe, ArtTitle } from "./types";

export interface ArtSize {
  w: number;
  h: number;
}

export const artSize: Record<ArtKind, ArtSize> = {
  poster: { w: 640, h: 960 },
  backdrop: { w: 640, h: 360 },
};

const maxDpr = 2;
const regrow = 1.1;

export const paintSize = (cssW: number, cssH: number, dpr: number): ArtSize => {
  const k = Math.min(dpr || 1, maxDpr);
  return { w: Math.max(1, Math.round(cssW * k)), h: Math.max(1, Math.round(cssH * k)) };
};

export const outgrown = (have: ArtSize | null, want: ArtSize): boolean =>
  !have || want.w > have.w * regrow || want.h > have.h * regrow || want.w * regrow < have.w || want.h * regrow < have.h;

const posterSpan = 2 / 3;
const wideSpan = 16 / 9;

export function frameCentre(span: number, wideCentre = -0.3): number {
  const k = Math.min(1, Math.max(0, (span - posterSpan) / (wideSpan - posterSpan)));
  return (wideCentre / wideSpan) * span * k;
}

export const FONT_STACK = 'Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';

export function paint(recipe: ArtRecipe, kind: ArtKind, size: ArtSize = artSize[kind]): HTMLCanvasElement {
  const { w, h } = size;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser has no 2D canvas to paint artwork with.");
  const span = w / h;
  const centre = kind === "poster" ? 0 : frameCentre(span, recipe.wideCentre);
  const f: Frame = { ctx, w, h, left: centre - span / 2, right: centre + span / 2, seed: recipe.seed };
  recipe.layers.forEach((layer, i) => {
    ctx.save();
    paintLayer(f, layer, mulberry32(recipe.seed * 9973 + i * 131));
    ctx.restore();
  });
  vignette(f, recipe.vignette ?? 0.35);
  if (kind === "poster") title(f, recipe.title, recipe.type);
  grain(f, recipe.grain ?? 0.05);
  return canvas;
}

function vignette(f: Frame, strength: number): void {
  if (strength <= 0) return;
  const { ctx, w, h } = f;
  const r = Math.hypot(w, h) / 2;
  const g = ctx.createRadialGradient(w / 2, h * 0.45, r * 0.35, w / 2, h * 0.45, r * 1.05);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    g.addColorStop(t, `rgba(0, 0, 0, ${(strength * t * t * (3 - 2 * t)).toFixed(4)})`);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function grain(f: Frame, amount: number): void {
  const { ctx, w, h } = f;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const seed = f.seed * 31 + 7;
  const scale = amount * 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = d[i]!;
      const g = d[i + 1]!;
      const b = d[i + 2]!;
      const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const fine = hash2(x, y, seed) + hash2(x, y, seed + 1) - 1;
      const clump = hash2(x >> 1, y >> 1, seed + 2) - 0.5;
      const amp = scale * (0.3 + 1.4 * Math.sqrt(luma * (1 - luma)));
      const n = (fine * 0.75 + clump * 0.6) * amp + (hash2(x, y, seed + 3) - hash2(x, y, seed + 4));
      d[i] = r + n;
      d[i + 1] = g + n;
      d[i + 2] = b + n;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function title(f: Frame, text: string, t: ArtTitle): void {
  const { ctx, w, h } = f;
  const margin = w * 0.075;
  const px = Math.round(t.size * w);
  const track = (t.track ?? 0) * px;
  const font = `${t.weight} ${px}px ${FONT_STACK}`;
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  const measure = (s: string): number => (track ? [...s].reduce((sum, ch) => sum + ctx.measureText(ch).width + track, -track) : ctx.measureText(s).width);
  const shown = t.upper ? text.toUpperCase() : text;
  const lines = t.lines ? t.lines.map((l) => (t.upper ? l.toUpperCase() : l)) : balance(shown.split(" "), w - margin * 2, measure);
  const lead = px * (t.upper ? 1.18 : 1.04);
  const creditPx = w * 0.024;
  const credit = t.credit && creditPx >= 6 ? { px: Math.round(creditPx), gap: px * 0.55 } : null;
  const block = lead * (lines.length - 1) + (credit ? credit.gap + credit.px : 0);
  const cap = px * 0.71;
  const first =
    t.place === "top" ? margin * 1.05 + cap : t.place === "bottom" ? h - margin * 1.1 - block : (h - block - cap) / 2 + cap;
  ctx.fillStyle = rgba(t.color);
  lines.forEach((line, i) => {
    const lw = measure(line);
    const x = t.align === "centre" ? (w - lw) / 2 : margin;
    draw(ctx, line, x, first + i * lead, track);
  });
  if (credit && t.credit) {
    ctx.font = `500 ${credit.px}px ${FONT_STACK}`;
    const ct = credit.px * 0.22;
    const cw = [...t.credit].reduce((s, ch) => s + ctx.measureText(ch).width + ct, -ct);
    ctx.fillStyle = rgba(t.color, 0.72);
    draw(ctx, t.credit.toUpperCase(), t.align === "centre" ? (w - cw) / 2 : margin, first + lead * (lines.length - 1) + credit.gap + credit.px, ct);
  }
  ctx.font = font;
}

function draw(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, track: number): void {
  if (!track) {
    ctx.fillText(s, x, y);
    return;
  }
  let cx = x;
  for (const ch of s) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + track;
  }
}

function balance(words: readonly string[], max: number, measure: (s: string) => number): string[] {
  const n = words.length;
  let best: string[] = [words.join(" ")];
  if (measure(best[0]!) <= max) return best;
  let bestScore = Infinity;
  for (let mask = 1; mask < 1 << (n - 1); mask++) {
    const lines: string[] = [];
    let cur: string[] = [words[0]!];
    for (let i = 1; i < n; i++) {
      if (mask & (1 << (i - 1))) {
        lines.push(cur.join(" "));
        cur = [];
      }
      cur.push(words[i]!);
    }
    lines.push(cur.join(" "));
    const widths = lines.map(measure);
    const over = Math.max(...widths) > max ? 1e6 : 0;
    const score = over + lines.length * 1e4 + (Math.max(...widths) - Math.min(...widths));
    if (score < bestScore) {
      bestScore = score;
      best = lines;
    }
  }
  return best;
}

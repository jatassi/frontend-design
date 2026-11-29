import { lchToSrgb, mixLch } from "../palette/oklab";
import type { Oklch } from "../palette/palette";
import type { Rng } from "./noise";

export interface Frame {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  left: number;
  right: number;
  seed: number;
}

export const X = (f: Frame, x: number): number => (x - f.left) * f.h;
export const Y = (f: Frame, y: number): number => y * f.h;
export const S = (f: Frame, s: number): number => s * f.h;

export function rgba(c: Oklch, alpha = 1): string {
  const [r, g, b] = lchToSrgb(c);
  return `rgba(${r.toFixed(2)}, ${g.toFixed(2)}, ${b.toFixed(2)}, ${Math.max(0, Math.min(1, alpha)).toFixed(4)})`;
}

export const mix = mixLch;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const between = (rng: Rng, a: number, b: number): number => a + (b - a) * rng();

export function falloff(g: CanvasGradient, color: Oklch, strength: number, sharpness = 4.5): void {
  const end = Math.exp(-sharpness);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const a = (Math.exp(-sharpness * t) - end) / (1 - end);
    g.addColorStop(t, rgba(color, strength * a));
  }
}

export function glow(f: Frame, x: number, y: number, r: number, color: Oklch, strength: number, squash = 1, mode: GlobalCompositeOperation = "screen"): void {
  const { ctx } = f;
  const R = S(f, r);
  if (R < 0.5 || strength <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = mode;
  ctx.translate(X(f, x), Y(f, y));
  ctx.scale(1, squash);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  falloff(g, color, strength);
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, R * 2, R * 2);
  ctx.restore();
}

export function disc(f: Frame, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  const { ctx } = f;
  ctx.beginPath();
  ctx.arc(X(f, x), Y(f, y), Math.max(0.3, S(f, r)), 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function vertical(f: Frame, top: number, bottom: number, stops: readonly (readonly [number, Oklch, number?])[]): CanvasGradient {
  const g = f.ctx.createLinearGradient(0, Y(f, top), 0, Y(f, bottom));
  for (const [at, c, a] of stops) g.addColorStop(Math.max(0, Math.min(1, at)), rgba(c, a ?? 1));
  return g;
}

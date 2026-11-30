import { mixLch } from "../palette/oklab";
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
export declare const X: (f: Frame, x: number) => number;
export declare const Y: (f: Frame, y: number) => number;
export declare const S: (f: Frame, s: number) => number;
export declare function rgba(c: Oklch, alpha?: number): string;
export declare const mix: typeof mixLch;
export declare const lerp: (a: number, b: number, t: number) => number;
export declare const between: (rng: Rng, a: number, b: number) => number;
export declare function glow(f: Frame, x: number, y: number, r: number, color: Oklch, strength: number, squash?: number, mode?: GlobalCompositeOperation): void;
export declare function disc(f: Frame, x: number, y: number, r: number, fill: string | CanvasGradient): void;
export declare function vertical(f: Frame, top: number, bottom: number, stops: readonly (readonly [number, Oklch, number?])[]): CanvasGradient;

import type { Oklch } from "./palette";
export interface Lab {
    l: number;
    a: number;
    b: number;
}
export type Rgb = readonly [number, number, number];
export declare const toLinear: (c: number) => number;
export declare const toGamma: (c: number) => number;
export declare const linearByte: Float64Array;
export declare function linearToLab(r: number, g: number, b: number): Lab;
export declare function labToLinear({ l: L, a, b }: Lab): Rgb;
export declare const labToLch: ({ l, a, b }: Lab) => Oklch;
export declare const lchToLab: ({ l, c, h }: Oklch) => Lab;
export declare function lchToLinear(color: Oklch): Rgb;
export declare const clamp01: (v: number) => number;
export declare function lchToSrgb(color: Oklch): Rgb;
export declare function mixLch(a: Oklch, b: Oklch, t: number): Oklch;

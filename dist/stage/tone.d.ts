import type { Theme } from "../look";
import { type Rgb } from "../palette/oklab";
export interface Bound {
    kind: "ceiling" | "floor";
    at: number;
}
export declare const knee = 0.8;
export declare const boundFor: (theme: Theme) => Bound;
export declare const fieldChroma: Readonly<Record<Theme, number>>;
export declare function compressL(l: number, bound: Bound): number;
export declare function fitChroma(l: number, a: number, b: number): Rgb;
export declare function toneMap(lin: Rgb, bound: Bound, chromaCap: number): Rgb;
export type ToneName = "ground" | "panel" | "band" | "content" | "overlay" | "well";
export declare const surfaceTones: Readonly<Record<Theme, Readonly<Record<ToneName, number>>>>;
export declare const mutedInk: Readonly<Record<Theme, number>>;
export declare const tintShare = 0.25;
export declare const frostSpec: {
    readonly alpha: 0.7;
    readonly blur: 12;
    readonly saturate: 2;
};
interface Veil {
    contrast: number;
    brightness: number;
}
export declare const veils: Readonly<Record<Theme, Veil>>;
interface Lift {
    ink: 0 | 1;
    alpha: number;
}
export declare function liftFor(theme: Theme, tone: ToneName): Lift;
export declare const lifted: (lift: Lift, under: number) => number;
type TextSurface = "panel" | "tray head" | "tray body" | "phone tray head" | "phone tray body" | "float" | "phone bar" | "tooltip";
export declare const textSurfaces: readonly TextSurface[];
export declare function worstContrast(surface: TextSurface, theme: Theme, reduceTransparency: boolean): number;
export {};

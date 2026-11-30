import type { Theme } from "../look";
import { type Rgb } from "../palette/oklab";
import type { Oklch } from "../palette/palette";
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
export type StatusTone = "ok" | "bad" | "run" | "info";
export declare const statusTones: readonly ["ok", "bad", "run", "info"];
export interface Tint extends Oklch {
    alpha: number;
}
export declare const statusTint: Readonly<Record<Theme, Readonly<Record<StatusTone, Tint>>>>;
export declare const statusText: Readonly<Record<Theme, Readonly<Record<StatusTone, Oklch>>>>;
export declare const badSolid: Readonly<Record<Theme, Oklch>>;
export declare const onBad: Oklch;
export declare const contrast: (a: Oklch, b: Oklch) => number;
export declare function worstContrast(surface: TextSurface, theme: Theme, reduceTransparency: boolean, ink?: Oklch, tint?: Tint): number;
export {};

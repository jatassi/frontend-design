import type { Palette } from "../palette/palette";
import type { Theme } from "../look";
export declare const artWidth = 64;
export declare const artHeight = 36;
export interface Art {
    readonly lin: Float32Array;
    readonly srgb: Uint8ClampedArray;
}
export interface Glow {
    x: number;
    y: number;
    r: number;
    l: number;
    a: number;
    b: number;
    k: number;
}
export interface FieldState {
    art: Float32Array | null;
    glows: readonly Glow[];
}
export interface FieldInputs {
    palette: Palette;
    art: Art | null;
}
export interface Transition {
    from: FieldState;
    to: FieldState;
    t0: number;
    duration: number;
    glide: boolean;
}
export interface FieldMix {
    artA: Float32Array | null;
    artB: Float32Array | null;
    mix: number;
    glows: readonly Glow[];
    done: boolean;
}
export declare const artAspect: number;
export declare function cover(viewW: number, viewH: number, aspect: number): [number, number, number, number];
export declare const fieldGains: Readonly<Record<Theme, {
    art: number;
    glow: number;
}>>;
export declare const stain: {
    readonly soft: 0.06;
    readonly hue: 0.55;
    readonly dim: 0.06;
};
export declare const paletteMs = 1100;
export declare const reducedMs = 300;
export declare function targetState({ palette, art }: FieldInputs): FieldState;
export declare function startTransition(current: FieldState, next: FieldState, now: number, reduceMotion: boolean): Transition;
export declare const settled: (state: FieldState, now: number) => Transition;
export declare function mixAt(tr: Transition, now: number): FieldMix;
export declare function stateAt(tr: Transition, now: number): FieldState;

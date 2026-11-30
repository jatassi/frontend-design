import type { Box, Emitter } from "./source";
type Rgb = readonly [number, number, number];
export interface Paint {
    host: Box;
    radius: number;
    scale: number;
    emitters: readonly Emitter[];
    wash: Rgb;
    hot: Rgb;
    light: boolean;
    seed: number;
}
export interface Surface {
    paint(p: Paint): void;
    dispose(): void;
}
export declare function createSurface(wrapper: HTMLElement): Surface;
export {};

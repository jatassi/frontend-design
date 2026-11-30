import type { ArtworkId } from "../artwork/types";
import type { Theme } from "../look";
import type { Palette } from "../palette/palette";
export type StageMode = "gl" | "css" | "lost";
export type Device = "desktop" | "phone";
export interface Env {
    mode: StageMode;
    device: Device;
    reduceMotion: boolean;
    reduceTransparency: boolean;
}
export interface EnvOverrides {
    forceMode?: "css" | undefined;
    device?: Device | undefined;
    reduceMotion?: boolean | undefined;
    reduceTransparency?: boolean | undefined;
}
export interface StageConfig {
    theme: Theme;
    overrides?: EnvOverrides | undefined;
}
export interface Scene {
    palette: Palette;
    backdrop: ArtworkId | null;
}
export interface Point {
    x: number;
    y: number;
}
export interface StageProbe {
    mode: StageMode;
    frames: number;
    settled: boolean;
    rung: 0 | 1 | 2;
    samples: readonly number[];
    at: readonly number[];
}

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
  forceMode?: "css";
  device?: Device;
  reduceMotion?: boolean;
  reduceTransparency?: boolean;
}

export interface StageConfig {
  theme: Theme;
  overrides?: EnvOverrides;
}

export interface Scene {
  palette: Palette;
  backdrop: ArtworkId | null;
}

export interface Point {
  x: number;
  y: number;
}

export type LightSpec =
  | { kind: "precious"; shape: "rim" }
  | { kind: "alive"; shape: "rim" | "edge"; edge?: "top" | "bottom" | "start" }
  | { kind: "dangerous"; shape: "beam"; path: readonly Point[] };

export interface StageProbe {
  mode: StageMode;
  frames: number;
  settled: boolean;
  rung: 0 | 1 | 2;
  samples: readonly number[];
  at: readonly number[];
}

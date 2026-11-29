import type { ArtworkId } from "../artwork/types";
import type { Palette } from "../palette/palette";
import type { ColourReach, GlassReach, Theme } from "../variant";

export type StageMode = "gl" | "css" | "lost";
export type Engine = "blink" | "webkit" | "gecko";
export type Device = "desktop" | "phone";

export interface Env {
  mode: StageMode;
  engine: Engine;
  device: Device;
  reduceMotion: boolean;
  reduceTransparency: boolean;
}

export interface EnvOverrides {
  forceMode?: "css";
  engine?: Engine;
  device?: Device;
  reduceMotion?: boolean;
  reduceTransparency?: boolean;
}

export interface StageConfig {
  colour: ColourReach;
  glass: GlassReach;
  theme: Theme;
  overrides?: EnvOverrides;
}

export interface Scene {
  palette: Palette;
  backdrop: ArtworkId | null;
}

export type SurfaceRole =
  | "topbar" | "sidebar" | "panel" | "tray" | "card"
  | "capsule"
  | "float" | "tooltip" | "dialog" | "toast" | "sheet"
  | "m-topbar" | "m-tabbar"
  | "art"
  | "scrim";

export interface SurfaceSpec {
  role: SurfaceRole;
  radius?: number;
  motion?: "static" | "scrolls";
  stage?: boolean;
  art?: ArtworkId;
  fade?: number;
}

export type Material = "none" | "solid" | "frost" | "frost-lens" | "canvas";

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

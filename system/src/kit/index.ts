export * from "./variant";
export * from "./icons";
export { neutralPalette, oklchCss, type Oklch, type Palette, type Swatch } from "./palette/palette";
export { artworkId, type ArtDisc, type ArtKind, type ArtRecipe, type ArtworkId } from "./artwork/types";
export { artwork, registerArtwork } from "./artwork/store";
export type {
  Device, Engine, Env, EnvOverrides, LightSpec, Material, Point, Scene, StageConfig, StageMode, StageProbe,
  SurfaceRole, SurfaceSpec,
} from "./stage/model";
export { resolveMaterial, wantedMaterial } from "./stage/materials";
export { engineFromUserAgent, getEnv, phoneQuery, probeCapabilities, subscribeEnv } from "./stage/env";
export { probeStage } from "./stage/probe";
export { configureStage, Light, StageCanvas, useEnv, useLight, useStageMode, useSurface, type LightProps } from "./stage/react";
export { useAmbient, type AmbientOptions, type AmbientSource } from "./ambient/react";

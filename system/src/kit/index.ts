export * from "./variant";
export * from "./icons";
export * from "./palette";
export * from "./artwork";
export * from "./primitives";
export * from "./motion";
export type {
  Device, Engine, Env, EnvOverrides, LightSpec, Material, Point, Scene, StageConfig, StageMode, StageProbe,
  SurfaceRole, SurfaceSpec,
} from "./stage/model";
export { resolveMaterial, wantedMaterial } from "./stage/materials";
export { engineFromUserAgent, getEnv, phoneQuery, probeCapabilities, subscribeEnv } from "./stage/env";
export { probeStage } from "./stage/probe";
export { configureStage, Light, StageCanvas, useEnv, useLight, useStageMode, useSurface, type LightProps } from "./stage/react";
export { useAmbient, type AmbientOptions, type AmbientSource } from "./ambient/react";
export * from "./features/journey";
export * from "./features/request";
export {
  EpisodeStrip, fold, foldOver, Poster, SeasonSection, WorkHero,
  type CellStatus, type ChipTone, type EpisodeRow, type EpisodeStripProps, type HeroView, type PosterProps, type PosterView,
  type SeasonSectionProps, type SeasonView, type Segment as StripSegment, type StripCell, type StripGroup, type WorkChip, type WorkHeroProps,
} from "./features/work";
export * from "./features/search-plan";
export * from "./features/nodes";
export * from "./features/command";

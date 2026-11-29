import { artwork } from "../artwork/store";
import type { Palette } from "../palette/palette";
import { artFromSource, type ArtSource } from "./art";
import { getStageConfig, subscribeStageConfig, configureStage } from "./config";
import { getEnv, setStageMode, subscribeEnv } from "./env";
import type { Art } from "./field-state";
import { createField, type Field, type FieldEdges } from "./field";
import type { PlaneSpec, Pyramid, Regions, ScreenLayer } from "./gl/renderer";
import { createGlassLayer } from "./glass/layer";
import type { Point, Scene, StageConfig, StageMode, StageProbe } from "./model";
import { createSurfaces, type Surfaces } from "./surfaces";

export interface Stage {
  attach(canvas: HTMLCanvasElement, cssHost: HTMLElement): () => void;
  setScene(scene: Scene): void;
  setSceneWithBitmap(palette: Palette, source: ArtSource | null): void;
  configure(config: StageConfig): void;
  setRegions(regions: Regions): void;
  setPlanes(planes: readonly PlaneSpec[]): void;
  addLayer(layer: ScreenLayer): () => void;
  pyramid(): Pyramid | null;
  invalidate(pass?: "ambient" | "scene" | "screen"): void;
  renderNow(): void;
  mode(): StageMode;
  probe(points?: readonly Point[]): StageProbe;
  edges(): FieldEdges | null;
  subscribePlanes(fn: () => void): () => void;
  surfaces: Surfaces;
}

const arts = new WeakMap<ArtSource, Art>();

export function artFor(source: ArtSource): Art {
  const hit = arts.get(source);
  if (hit) return hit;
  const made = artFromSource(source);
  arts.set(source, made);
  return made;
}

export function lookFromConfig(): Parameters<Field["configure"]>[0] {
  const config = getStageConfig();
  const env = getEnv();
  return {
    colour: config.colour,
    theme: config.theme,
    reduceMotion: env.reduceMotion,
    phone: env.device === "phone",
    forceCss: config.overrides?.forceMode === "css",
  };
}

function build(): Stage {
  const field = createField("auto");
  let seq = 0;
  const sync = (): void => field.configure(lookFromConfig());
  subscribeStageConfig(sync);
  subscribeEnv(sync);
  field.subscribe(() => setStageMode(field.mode()));
  sync();
  const surfaces = createSurfaces({ setPlanes: field.setPlanes, setRegions: field.setRegions, render: field.renderNow });
  field.addLayer(createGlassLayer(surfaces.scene));

  const show = (palette: Palette, source: ArtSource | null): void => field.show(palette, source ? artFor(source) : null);

  return {
    attach(canvas, cssHost) {
      sync();
      return field.attach(canvas, cssHost);
    },
    setScene(scene) {
      const mine = ++seq;
      if (!scene.backdrop) return show(scene.palette, null);
      artwork(scene.backdrop, "backdrop").then(
        (bitmap) => mine === seq && show(scene.palette, bitmap),
        () => mine === seq && show(scene.palette, null),
      );
    },
    setSceneWithBitmap(palette, source) {
      ++seq;
      show(palette, source);
    },
    configure: configureStage,
    setRegions: field.setRegions,
    setPlanes: field.setPlanes,
    addLayer: field.addLayer,
    pyramid: field.pyramid,
    invalidate: field.invalidate,
    renderNow: field.renderNow,
    mode: field.mode,
    probe: field.probe,
    edges: field.edges,
    subscribePlanes: field.subscribePlanes,
    surfaces,
  };
}

let stage: Stage | null = null;

export function createStage(): Stage {
  stage ??= build();
  return stage;
}

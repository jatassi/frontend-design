import { artwork } from "../artwork/store";
import type { Palette } from "../palette/palette";
import { artFromSource, type ArtSource } from "./art";
import { getStageConfig, subscribeStageConfig } from "./config";
import { getEnv, setStageMode, subscribeEnv } from "./env";
import type { Art } from "./field-state";
import { createField, type FieldEdges, type FieldLook } from "./field";
import { createGlassLayer } from "./glass/layer";
import type { Point, Scene, StageProbe } from "./model";
import { createSurfaces, type Surfaces } from "./surfaces";

export interface Stage {
  attach(canvas: HTMLCanvasElement, cssHost: HTMLElement): () => void;
  setScene(scene: Scene): void;
  setSceneWithBitmap(palette: Palette, source: ArtSource | null): void;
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

function lookFromConfig(): FieldLook {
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

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { artworkId, neutralPalette, oklchCss, useEnv, type Oklch, type Palette, type Theme } from "../../../../kit";
import { fbm1 } from "../../../../kit/artwork/noise";
import { samplePixels } from "../../../../kit/palette/sample";
import {
  artFor, boundFor, createField, createStage, getStageConfig, paletteMs, reducedMs, srgbBytesToL, subscribeStageConfig,
  type Backend, type Field, type FieldLook,
} from "../../../../kit/stage";
import type { KitSection } from "../section";
import "./field.css";

interface Ridge {
  base: number;
  amp: number;
  freq: number;
  seed: number;
  color: Oklch;
}

interface Recipe {
  sky: readonly [Oklch, Oklch];
  disc?: { x: number; y: number; r: number; color: Oklch };
  ridges: readonly Ridge[];
}

interface Demo {
  id: string;
  name: string;
  note: string;
  recipe: Recipe;
}

const lch = (l: number, c: number, h: number): Oklch => ({ l, c, h });

const demos: readonly Demo[] = [
  {
    id: "tide",
    name: "Low tide",
    note: "Three hues",
    recipe: {
      sky: [lch(0.34, 0.09, 255), lch(0.66, 0.1, 215)],
      disc: { x: 0.72, y: 0.3, r: 0.08, color: lch(0.86, 0.14, 75) },
      ridges: [
        { base: 0.62, amp: 0.08, freq: 3, seed: 4, color: lch(0.36, 0.08, 240) },
        { base: 0.76, amp: 0.05, freq: 5, seed: 9, color: lch(0.24, 0.06, 250) },
      ],
    },
  },
  {
    id: "snow",
    name: "Snowfield",
    note: "Near white",
    recipe: {
      sky: [lch(0.985, 0.008, 240), lch(0.94, 0.02, 245)],
      disc: { x: 0.3, y: 0.26, r: 0.11, color: lch(1, 0, 0) },
      ridges: [
        { base: 0.6, amp: 0.07, freq: 2.5, seed: 2, color: lch(0.92, 0.02, 250) },
        { base: 0.74, amp: 0.05, freq: 4, seed: 7, color: lch(0.99, 0.004, 240) },
      ],
    },
  },
  {
    id: "ash",
    name: "Ash",
    note: "Monochrome",
    recipe: {
      sky: [lch(0.58, 0, 0), lch(0.3, 0, 0)],
      disc: { x: 0.64, y: 0.24, r: 0.06, color: lch(0.92, 0, 0) },
      ridges: [
        { base: 0.58, amp: 0.1, freq: 3.5, seed: 5, color: lch(0.4, 0, 0) },
        { base: 0.72, amp: 0.06, freq: 6, seed: 11, color: lch(0.18, 0, 0) },
      ],
    },
  },
  {
    id: "ember",
    name: "Ember",
    note: "Saturated red",
    recipe: {
      sky: [lch(0.36, 0.14, 22), lch(0.62, 0.2, 35)],
      disc: { x: 0.42, y: 0.42, r: 0.1, color: lch(0.8, 0.17, 55) },
      ridges: [
        { base: 0.64, amp: 0.07, freq: 3, seed: 3, color: lch(0.3, 0.12, 25) },
        { base: 0.8, amp: 0.04, freq: 5, seed: 8, color: lch(0.18, 0.07, 20) },
      ],
    },
  },
];

const W = 640;
const H = 360;

function paint({ sky, disc, ridges }: Recipe): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, oklchCss(sky[0]));
  g.addColorStop(1, oklchCss(sky[1]));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (disc) {
    const r = disc.r * W;
    const halo = ctx.createRadialGradient(disc.x * W, disc.y * H, r * 0.8, disc.x * W, disc.y * H, r * 3.2);
    halo.addColorStop(0, oklchCss(disc.color, 0.45));
    halo.addColorStop(1, oklchCss(disc.color, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = oklchCss(disc.color);
    ctx.beginPath();
    ctx.arc(disc.x * W, disc.y * H, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const ridge of ridges) {
    ctx.fillStyle = oklchCss(ridge.color);
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) ctx.lineTo(x, (ridge.base + (fbm1((x / W) * ridge.freq, ridge.seed) - 0.5) * ridge.amp * 2) * H);
    ctx.lineTo(W, H);
    ctx.fill();
  }
  return canvas;
}

interface Backdrop {
  canvas: HTMLCanvasElement;
  palette: Palette;
  url: string;
  brightest: number;
  darkest: number;
}

const backdrops = new Map<string, Backdrop>();

function backdropOf(demo: Demo): Backdrop {
  const hit = backdrops.get(demo.id);
  if (hit) return hit;
  const canvas = paint(demo.recipe);
  const small = document.createElement("canvas");
  small.width = 48;
  small.height = 27;
  const ctx = small.getContext("2d", { willReadFrequently: true });
  ctx?.drawImage(canvas, 0, 0, 48, 27);
  const data = ctx?.getImageData(0, 0, 48, 27).data;
  const palette = data ? samplePixels(data, 48, 27, artworkId(`demo-${demo.id}`)) : neutralPalette;
  let brightest = 0;
  let darkest = 1;
  const px = canvas.getContext("2d")?.getImageData(0, 0, W, H).data;
  if (px)
    for (let i = 0; i < px.length; i += 64) {
      const l = srgbBytesToL(px[i] ?? 0, px[i + 1] ?? 0, px[i + 2] ?? 0);
      brightest = Math.max(brightest, l);
      darkest = Math.min(darkest, l);
    }
  const made = { canvas, palette, url: canvas.toDataURL("image/png"), brightest, darkest };
  backdrops.set(demo.id, made);
  return made;
}

type Choice = "neutral" | Demo["id"];

const fmt = (l: number): string => l.toFixed(3).replace(/^0/, "");

function useLook(): FieldLook {
  const { colour, theme } = useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig);
  const { reduceMotion, device } = useEnv();
  return useMemo(() => ({ colour, theme, reduceMotion, phone: device === "phone", forceCss: false }), [colour, theme, reduceMotion, device]);
}

function Preview({ backend, choice, onProbe }: { backend: Backend; choice: Choice; onProbe?: (l: number | null) => void }): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<Field | null>(null);
  const [mode, setMode] = useState<"on" | "off">("on");
  const look = useLook();

  useEffect(() => {
    const f = createField(backend);
    field.current = f;
    const detach = f.attach(canvas.current, host.current);
    setMode(f.active() === "none" ? "off" : "on");
    const off = f.subscribe(() => setMode(f.active() === "none" ? "off" : "on"));
    return () => {
      off();
      detach();
      field.current = null;
    };
  }, [backend]);

  useEffect(() => field.current?.configure(look), [look]);

  useEffect(() => {
    const demo = demos.find((d) => d.id === choice);
    const b = demo ? backdropOf(demo) : null;
    field.current?.show(b?.palette ?? neutralPalette, b ? artFor(b.canvas) : null);
    if (!onProbe) return;
    onProbe(null);
    const id = window.setTimeout(() => {
      const samples = field.current?.probe().samples ?? [];
      if (samples.length === 0) return onProbe(null);
      onProbe(look.theme === "dark" ? Math.max(...samples) : Math.min(...samples));
    }, (look.reduceMotion ? reducedMs : paletteMs) + 120);
    return () => window.clearTimeout(id);
  }, [choice, look, onProbe]);

  return (
    <div className="fg-view">
      {backend === "css" ? <div ref={host} className="fg-css" /> : <canvas ref={canvas} className="fg-canvas" />}
      {mode === "off" ? <span className="fg-off">WebGL2 is off in this browser</span> : null}
    </div>
  );
}

function readout(theme: Theme, l: number | null): string {
  const bound = boundFor(theme, "ground");
  if (l === null) return "Measuring";
  return theme === "dark" ? `Brightest L ${fmt(l)} under the ${fmt(bound.at)} ceiling` : `Darkest L ${fmt(l)} over the ${fmt(bound.at)} floor`;
}

function FieldGallery(): ReactNode {
  const [choice, setChoice] = useState<Choice>("neutral");
  const [measured, setMeasured] = useState<number | null>(null);
  const { theme } = useLook();
  const demo = demos.find((d) => d.id === choice);
  const backdrop = demo ? backdropOf(demo) : null;

  useEffect(() => {
    const stage = createStage();
    stage.setSceneWithBitmap(backdrop?.palette ?? neutralPalette, backdrop?.canvas ?? null);
  }, [backdrop]);

  useEffect(() => () => createStage().setSceneWithBitmap(neutralPalette, null), []);

  const options: readonly { id: Choice; name: string }[] = [{ id: "neutral", name: "Neutral" }, ...demos];

  return (
    <div className="fg">
      <div className="fg-bar" role="group" aria-label="Backdrop">
        {options.map((o) => (
          <button key={o.id} type="button" className="fg-opt" data-press aria-pressed={choice === o.id} onClick={() => setChoice(o.id)}>
            {o.name}
          </button>
        ))}
      </div>

      <div className="fg-panes">
        <figure className="fg-pane">
          <div className="fg-view fg-art">
            {backdrop ? <img src={backdrop.url} alt="" /> : <span className="fg-off">No backdrop</span>}
          </div>
          <figcaption>
            <b>Backdrop</b>
            <span>
              {backdrop
                ? `${demo?.note} · L ${fmt(backdrop.darkest)} to ${fmt(backdrop.brightest)} · ${backdrop.palette.swatches.length} swatches`
                : "Palette glows only, no art"}
            </span>
          </figcaption>
        </figure>
        <figure className="fg-pane">
          <Preview backend="gl" choice={choice} onProbe={setMeasured} />
          <figcaption>
            <b>GL stage</b>
            <span>{readout(theme, measured)}</span>
          </figcaption>
        </figure>
        <figure className="fg-pane">
          <Preview backend="css" choice={choice} />
          <figcaption>
            <b>CSS stage</b>
            <span>The fallback. Same tone map on the CPU, blurred by CSS.</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

export const section: KitSection = {
  id: "field",
  title: "Field",
  description: "The artwork as light behind the page. Pick a backdrop to watch the field drift to it.",
  order: 10,
  Component: FieldGallery,
};

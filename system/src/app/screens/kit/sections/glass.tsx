import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { artwork, artworkId, useEnv, type Material, type Palette, type SurfaceRole, type Theme } from "../../../../kit";
import { Artwork } from "../../../../kit/artwork";
import { artworkPalette } from "../../../../kit/palette";
import {
  artFor, createField, createGlassLayer, getStageConfig, opticsFor, subscribeStageConfig,
  type Backend, type Field, type FieldLook, type GlassPane, type GlassScene, type Optics,
} from "../../../../kit/stage";
import type { KitSection } from "../section";
import "./glass.css";

const art = artworkId("north-of-ember");
const title = "North of Ember";

interface Tile {
  id: string;
  name: string;
  note: string;
  role: SurfaceRole;
  material: Material;
  optics?: Optics | null;
  shape: "panel" | "capsule" | "card";
}

function useLook(): FieldLook {
  const { colour, theme } = useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig);
  const { reduceMotion, device } = useEnv();
  return useMemo(() => ({ colour, theme, reduceMotion, phone: device === "phone", forceCss: false }), [colour, theme, reduceMotion, device]);
}

interface Backdrop {
  bitmap: ImageBitmap;
  palette: Palette;
}

function useBackdrop(): Backdrop | null {
  const [backdrop, setBackdrop] = useState<Backdrop | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all([artwork(art, "backdrop"), artworkPalette(art)]).then(([bitmap, palette]) => live && setBackdrop({ bitmap, palette }), () => {});
    return () => {
      live = false;
    };
  }, []);
  return backdrop;
}

function useNear(ref: RefObject<HTMLElement | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry?.isIntersecting ?? false), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return near;
}

function Specimen({ backend, tiles, backdrop, className }: { backend: Backend; tiles: readonly Tile[]; backdrop: Backdrop | null; className?: string }): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<Field | null>(null);
  const scene = useRef<GlassScene>({ panes: [], heroes: [] });
  const [off, setOff] = useState(false);
  const look = useLook();
  const near = useNear(box);
  const lookRef = useRef(look);
  const remeasure = useRef<() => void>(() => {});
  lookRef.current = look;

  useEffect(() => {
    if (!backdrop || !near) return;
    const f = createField(backend);
    field.current = f;
    f.configure(lookRef.current);
    f.show(backdrop.palette, artFor(backdrop.bitmap));
    f.setRegions({ openStage: true, scrims: [] });
    const dropLayer = f.addLayer(createGlassLayer(() => scene.current));
    const detach = f.attach(canvas.current, host.current);
    setOff(f.active() === "none");
    remeasure.current();
    return () => {
      dropLayer();
      detach();
      field.current = null;
    };
  }, [backend, backdrop, near]);

  useEffect(() => field.current?.configure(look), [look]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = (): void => {
      const f = field.current;
      if (!f) return;
      const base = el.getBoundingClientRect();
      const panes: GlassPane[] = [];
      for (const tile of tiles) {
        const node = el.querySelector<HTMLElement>(`[data-tile="${tile.id}"]`);
        if (!node || !tile.optics || tile.material !== "canvas") continue;
        const r = node.getBoundingClientRect();
        const radius = Number.parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
        panes.push({ rect: { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }, radius, optics: tile.optics });
      }
      scene.current = { panes, heroes: [] };
      f.setPlanes(backdrop && backend === "gl" ? [{ rect: { x: 0, y: 0, w: base.width, h: base.height }, source: backdrop.bitmap, radius: 0, fade: 0, text: null }] : []);
      f.renderNow();
    };
    remeasure.current = measure;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, [tiles, backdrop, backend, look]);

  return (
    <div ref={box} className={["gl-view", className].filter(Boolean).join(" ")}>
      {backend === "css" ? (
        <>
          <div ref={host} className="gl-under" />
          <Artwork id={art} title={title} kind="backdrop" className="gl-art" />
        </>
      ) : (
        <canvas ref={canvas} className="gl-under" />
      )}
      {off ? <span className="gl-off">WebGL2 is off in this browser</span> : null}
      {tiles.map((t) => (
        <div key={t.id} data-tile={t.id} data-role={t.role} data-material={t.material} className={`gl-tile gl-${t.shape}`}>
          <b>{t.name}</b>
          <span>{t.note}</span>
        </div>
      ))}
    </div>
  );
}

function materialsFor(theme: Theme, column: "gl" | "css" | "reduced"): Tile[] {
  const canvas: Material = column === "gl" ? "canvas" : column === "css" ? "frost" : "solid";
  const frost: Material = column === "reduced" ? "solid" : "frost";
  return [
    { id: "solid", name: "Solid", note: "Overlay tone", role: "float", material: "solid", shape: "card" },
    { id: "frost", name: "Frost", note: "backdrop-filter", role: "float", material: frost, shape: "card" },
    { id: "glass", name: "Glass", note: column === "gl" ? "Canvas, Window panel" : "Frost in its place", role: "panel", material: canvas, optics: opticsFor("panel", "chrome", theme), shape: "panel" },
    { id: "capsule", name: "Capsule", note: column === "gl" ? "Canvas, Liquid" : "Frost", role: "capsule", material: canvas, optics: opticsFor("capsule", "all", theme), shape: "capsule" },
  ];
}

function dialTiles(theme: Theme): Tile[] {
  const base = opticsFor("panel", "chrome", theme);
  if (!base) return [];
  const bezels = [0, 8, 16, 24].map((b): Tile => ({
    id: `bezel-${b}`, name: `Bezel ${b}`, note: `Refract ${Math.round(b * 0.6)}`, role: "panel", material: "canvas", shape: "panel",
    optics: { ...base, bezel: b, refract: b * 0.6, lod: 1 },
  }));
  const frosts = [0, 1.5, 3, 4.5].map((lod): Tile => ({
    id: `frost-${lod}`, name: `Frost ${lod}`, note: lod === 0 ? "Clear" : `Pyramid level ${lod}`, role: "panel", material: "canvas", shape: "panel",
    optics: { ...base, lod: lod + 0.001, tint: 0.3 },
  }));
  return [...bezels, ...frosts];
}

function GlassSpecimens(): ReactNode {
  const { theme } = useLook();
  const backdrop = useBackdrop();
  const columns = useMemo(
    () => [
      { id: "gl" as const, title: "GL stage", note: "Every engine with WebGL2, iOS included. The field bends in the bezel." },
      { id: "css" as const, title: "CSS stage", note: "No WebGL2 or a lost context. Glass falls back to frost." },
      { id: "reduced" as const, title: "Reduced transparency", note: "Every material turns solid. The field stays in the margins." },
    ].map((c) => ({ ...c, tiles: materialsFor(theme, c.id) })),
    [theme],
  );
  const dials = useMemo(() => dialTiles(theme), [theme]);

  return (
    <div className="gl">
      <div className="gl-panes">
        {columns.map((c) => (
          <figure key={c.id} className="gl-pane">
            <Specimen backend={c.id === "css" ? "css" : "gl"} tiles={c.tiles} backdrop={backdrop} />
            <figcaption>
              <b>{c.title}</b>
              <span>{c.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <figure className="gl-pane">
        <Specimen backend="gl" tiles={dials} backdrop={backdrop} className="gl-dials" />
        <figcaption>
          <b>Dials</b>
          <span>Bezel width with refraction at 0.6 of it, then frost from clear to the deepest pyramid level. Window panel tint, upper-left light.</span>
        </figcaption>
      </figure>
    </div>
  );
}

export const section: KitSection = {
  id: "glass",
  title: "Glass",
  description: "Materials over a real backdrop. Canvas glass is drawn by the stage, so it bends the same pixels in every browser.",
  order: 15,
  Component: GlassSpecimens,
};

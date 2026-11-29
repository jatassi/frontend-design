import { artwork } from "../artwork/store";
import type { ArtSource } from "./art";
import { getStageConfig, subscribeStageConfig } from "./config";
import type { PlaneSpec, Rect, Regions } from "./gl/renderer";
import { opticsFor } from "./glass/optics";
import type { GlassPane, GlassScene, Hero } from "./glass/layer";
import type { Material, SurfaceSpec } from "./model";

export interface Surfaces {
  register(el: HTMLElement, spec: SurfaceSpec, material: Material): () => void;
  setDim(el: HTMLElement, dim: number): void;
  scene(): GlassScene;
}

export interface SurfaceSink {
  setPlanes(planes: readonly PlaneSpec[]): void;
  setRegions(regions: Regions): void;
  render(): void;
}

interface Entry {
  el: HTMLElement;
  spec: SurfaceSpec;
  rect: Rect;
  radius: number;
  source: ArtSource | null;
  dim: number;
}

const zero: Rect = { x: 0, y: 0, w: 0, h: 0 };
const sameRect = (a: Rect, b: Rect): boolean => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
const samePlanes = (a: readonly PlaneSpec[], b: readonly PlaneSpec[]): boolean =>
  a.length === b.length &&
  a.every((p, i) => {
    const q = b[i];
    return q !== undefined && p.source === q.source && p.dim === q.dim && p.radius === q.radius && p.fade === q.fade && sameRect(p.rect, q.rect);
  });
const drawnOnly = (spec: SurfaceSpec): boolean => spec.role === "art" || spec.role === "scrim";

function scrollingAncestor(el: HTMLElement): HTMLElement | "document" | null {
  const stop = el.closest(".app-root");
  for (let node: HTMLElement | null = el; node && node !== stop; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.position === "fixed") return null;
    if (node !== el && /(auto|scroll|overlay)/.test(style.overflowX + style.overflowY)) return node;
  }
  const doc = document.scrollingElement;
  return doc && doc.scrollHeight > doc.clientHeight ? "document" : null;
}

export function createSurfaces(sink: SurfaceSink): Surfaces {
  const entries = new Map<HTMLElement, Entry>();
  let queued = false;
  let raf = 0;
  let observer: ResizeObserver | null = null;
  let scene: GlassScene = { panes: [], heroes: [] };
  let planesNow: readonly PlaneSpec[] = [];

  function measure(e: Entry): void {
    const r = e.el.getBoundingClientRect();
    e.rect = { x: r.left, y: r.top, w: r.width, h: r.height };
    e.radius = e.spec.radius ?? (Number.parseFloat(getComputedStyle(e.el).borderTopLeftRadius) || 0);
  }

  function publish(): void {
    const { glass, theme } = getStageConfig();
    const panes: GlassPane[] = [];
    const planes: PlaneSpec[] = [];
    const heroes: Hero[] = [];
    const scrims: Rect[] = [];
    let openStage = false;
    for (const e of entries.values()) {
      if (e.rect.w < 1 || e.rect.h < 1) continue;
      if (e.spec.role === "art") {
        if (e.spec.stage) openStage = true;
        else heroes.push({ rect: e.rect, fade: e.spec.fade ?? 0 });
        if (e.source) planes.push({ rect: e.rect, source: e.source, radius: e.radius, dim: e.dim, fade: e.spec.fade ?? 0 });
      } else if (e.spec.role === "scrim") scrims.push(e.rect);
      else {
        const optics = opticsFor(e.spec.role, glass, theme);
        if (optics) panes.push({ rect: e.rect, radius: e.radius, optics });
      }
    }
    scene = { panes, heroes };
    if (!samePlanes(planes, planesNow)) sink.setPlanes(planes);
    planesNow = planes;
    sink.setRegions({ openStage, scrims });
    sink.render();
  }

  function flush(): void {
    queued = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    for (const e of entries.values()) measure(e);
    publish();
  }

  function queue(): void {
    if (queued) return;
    queued = true;
    queueMicrotask(flush);
  }

  function nextFrame(): void {
    if (!raf) raf = requestAnimationFrame(flush);
  }

  function onScroll(): void {
    for (const e of entries.values()) if (e.spec.motion === "scrolls") return nextFrame();
  }

  function start(): void {
    observer = new ResizeObserver(flush);
    observer.observe(document.documentElement);
    window.addEventListener("resize", queue);
    window.visualViewport?.addEventListener("resize", queue);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  }

  function stop(): void {
    observer?.disconnect();
    observer = null;
    window.removeEventListener("resize", queue);
    window.visualViewport?.removeEventListener("resize", queue);
    document.removeEventListener("scroll", onScroll, { capture: true });
  }

  subscribeStageConfig(() => entries.size > 0 && queue());

  return {
    register(el, spec, material) {
      if (material !== "canvas") return () => {};
      if (import.meta.env.DEV && !drawnOnly(spec)) {
        const scroller = scrollingAncestor(el);
        if (scroller)
          console.warn(`A ${spec.role} drawn as canvas glass sits inside a scroller, so its glass would lag the page. Mark it motion "scrolls".`, el, scroller);
      }
      if (entries.size === 0) start();
      const entry: Entry = { el, spec, rect: zero, radius: 0, source: null, dim: 0 };
      entries.set(el, entry);
      observer?.observe(el);
      if (spec.role === "art" && spec.art)
        artwork(spec.art, "backdrop").then(
          (bitmap) => {
            if (entries.get(el) !== entry) return;
            entry.source = bitmap;
            queue();
          },
          () => {},
        );
      queue();
      return () => {
        if (entries.get(el) !== entry) return;
        entries.delete(el);
        observer?.unobserve(el);
        if (entries.size === 0) stop();
        queue();
      };
    },
    setDim(el, dim) {
      const e = entries.get(el);
      if (!e || e.dim === dim) return;
      e.dim = dim;
      nextFrame();
    },
    scene: () => scene,
  };
}

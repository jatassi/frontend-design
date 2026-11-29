import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Artwork } from "../artwork/Artwork";
import type { ArtworkId } from "../artwork/types";
import { getStageConfig, subscribeStageConfig } from "./config";
import { getEnv, subscribeEnv } from "./env";
import { resolveMaterial } from "./materials";
import type { Env, Material, StageMode, SurfaceSpec } from "./model";
import { attachLens } from "./lens";
import { createStage } from "./stage";
import "./stage.css";

export { configureStage } from "./config";
export { Light, useLight, type LightProps } from "./light/react";

export function useEnv(): Env {
  return useSyncExternalStore(subscribeEnv, getEnv, getEnv);
}

export function useStageMode(): StageMode {
  return useEnv().mode;
}

function writeRootFlags(env: Env): void {
  const root = document.documentElement.dataset;
  root.stage = env.mode === "gl" ? "gl" : "css";
  root.motion = env.reduceMotion ? "reduce" : "full";
  root.transparency = env.reduceTransparency ? "reduce" : "full";
  root.device = env.device;
}

export function StageCanvas(): ReactNode {
  const env = useEnv();
  const canvas = useRef<HTMLCanvasElement>(null);
  const css = useRef<HTMLDivElement>(null);
  useEffect(() => writeRootFlags(env), [env]);
  useEffect(() => {
    if (!canvas.current || !css.current) return;
    return createStage().attach(canvas.current, css.current);
  }, []);
  return (
    <>
      <canvas ref={canvas} className="kit-stage" aria-hidden="true" />
      <div ref={css} className="kit-stage-css" aria-hidden="true" />
    </>
  );
}

function useAttached<T extends HTMLElement>(ref: RefObject<T | null>): T | null {
  const [el, setEl] = useState<T | null>(null);
  useLayoutEffect(() => {
    let value = ref.current;
    setEl(value);
    Object.defineProperty(ref, "current", {
      configurable: true,
      get: () => value,
      set: (next: T | null) => {
        value = next;
        setEl(next);
      },
    });
  }, [ref]);
  return el;
}

export function useSurface(ref: RefObject<HTMLElement | null>, spec: SurfaceSpec): Material {
  const env = useEnv();
  const { glass } = useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig);
  const material = resolveMaterial(spec, glass, env);
  const el = useAttached(ref);
  const { role, radius, motion, stage, art, fade } = spec;
  useLayoutEffect(() => {
    if (!el || material !== "canvas") return;
    return createStage().surfaces.register(el, { role, radius, motion, stage, art, fade }, material);
  }, [el, material, role, radius, motion, stage, art, fade]);
  useLayoutEffect(() => {
    if (!el || material !== "frost-lens") return;
    return attachLens(el);
  }, [el, material]);
  return material;
}

export interface ScrollDim {
  target: "window" | "scroller";
  distance: number;
  to: number;
}

function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node; node = node.parentElement)
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
  return null;
}

export interface ArtPlaneProps {
  art: ArtworkId;
  title: string;
  stage?: boolean;
  dim?: number;
  fade?: number;
  scroll?: ScrollDim;
  className?: string;
}

export function ArtPlane({ art, title, stage, dim = 0, fade, scroll, className }: ArtPlaneProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const material = useSurface(ref, { role: "art", art, stage, fade });
  const target = scroll?.target;
  const distance = scroll?.distance ?? 1;
  const to = scroll?.to ?? dim;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const box = target === "scroller" ? scrollerOf(el) : null;
    const scroller = target === "window" ? window : box;
    const read = (): void => {
      const top = target === "window" ? window.scrollY : (box?.scrollTop ?? 0);
      const k = Math.min(1, Math.max(0, top / distance));
      const value = dim + (to - dim) * k;
      if (material === "canvas") createStage().surfaces.setDim(el, value);
      else el.style.setProperty("--art-dim", String(value));
    };
    read();
    scroller?.addEventListener("scroll", read, { passive: true });
    return () => scroller?.removeEventListener("scroll", read);
  }, [material, target, distance, dim, to]);
  return (
    <div
      ref={ref}
      className={["kit-art-plane", className].filter(Boolean).join(" ")}
      data-role="art"
      data-material={material}
      style={fade ? ({ "--art-fade": `${fade}px` } as CSSProperties) : undefined}
    >
      {material === "canvas" ? null : <Artwork id={art} title={title} kind="backdrop" className="kit-art-plane-dom" />}
    </div>
  );
}

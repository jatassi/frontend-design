import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { artwork, peekArtwork } from "../artwork/store";
import { getStageConfig, subscribeStageConfig } from "../stage/config";
import { getEnv } from "../stage/env";
import { paintField } from "../stage/css-stage";
import { paletteMs, reducedMs, targetState } from "../stage/field-state";
import { artFor, createStage } from "../stage/stage";
import { boundFor } from "../stage/tone";
import { ambient } from "./react";
import "./edges.css";

export interface Edges {
  top: string;
  bottom: string;
}

const cols = 12;
const rows = 40;

const hex = (px: Uint8ClampedArray, row: number): string => {
  const sum = [0, 0, 0];
  for (let i = 0; i < cols; i++)
    for (let c = 0; c < 3; c++) sum[c] = (sum[c] ?? 0) + (px[(row * cols + i) * 4 + c] ?? 0);
  return `#${sum.map((v) => Math.round(v / cols).toString(16).padStart(2, "0")).join("")}`;
};

export function edgeColours(): Edges {
  const drawn = createStage().edges();
  if (drawn) return drawn;
  const { palette, backdrop } = ambient().scene();
  const { colour, theme } = getStageConfig();
  const bitmap = backdrop ? peekArtwork(backdrop, "backdrop") : undefined;
  const state = targetState({ palette, art: bitmap ? artFor(bitmap) : null, colour });
  const px = paintField(state, { theme, bound: boundFor(theme, "ground") }, window.innerWidth, window.innerHeight, cols, rows, 0);
  return { top: hex(px, 0), bottom: hex(px, rows - 1) };
}

function writeThemeColour(colour: string): void {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colour);
}

export function EdgeStrips(): ReactNode {
  const [edges, setEdges] = useState<Edges | null>(null);
  useEffect(() => {
    let settle = 0;
    let frame = 0;
    let later = 0;
    let live = true;
    const refresh = (delay: number): void => {
      const next = edgeColours();
      setEdges(next);
      clearTimeout(settle);
      if (delay <= 0) writeThemeColour(next.top);
      else settle = window.setTimeout(() => writeThemeColour(next.top), delay);
    };
    const readLater = (ms: number): void => {
      clearTimeout(later);
      later = window.setTimeout(() => live && refresh(0), ms);
    };
    const onScene = (): void => {
      const { backdrop } = ambient().scene();
      const ms = getEnv().reduceMotion ? reducedMs : paletteMs;
      if (createStage().edges()) return readLater(ms);
      if (!backdrop || peekArtwork(backdrop, "backdrop")) return refresh(ms);
      artwork(backdrop, "backdrop").then(
        () => live && ambient().scene().backdrop === backdrop && refresh(ms),
        () => undefined,
      );
    };
    const onResize = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => refresh(0));
    };
    const offScene = ambient().subscribe(onScene);
    const offConfig = subscribeStageConfig(() => refresh(0));
    const offPlanes = createStage().subscribePlanes(() => readLater(160));
    window.addEventListener("resize", onResize);
    refresh(0);
    return () => {
      live = false;
      offScene();
      offConfig();
      offPlanes();
      clearTimeout(later);
      window.removeEventListener("resize", onResize);
      clearTimeout(settle);
      cancelAnimationFrame(frame);
    };
  }, []);
  const style = (colour: string | undefined): CSSProperties | undefined => (colour ? ({ "--edge": colour } as CSSProperties) : undefined);
  return (
    <>
      <div className="k-edge k-edge-top" style={style(edges?.top)} aria-hidden="true" />
      <div className="k-edge k-edge-bottom" style={style(edges?.bottom)} aria-hidden="true" />
    </>
  );
}

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { artwork, peekArtwork } from "./store";
import type { ArtKind, ArtworkId } from "./types";
import "./artwork.css";

export interface ArtworkProps {
  id: ArtworkId | null;
  title: string;
  kind?: ArtKind;
  className?: string;
}

type State = { id: ArtworkId | null; kind: ArtKind; status: "painting" | "missing" } | { id: ArtworkId; kind: ArtKind; status: "ready"; bitmap: ImageBitmap };

export function Artwork({ id, title, kind = "poster", className }: ArtworkProps): ReactNode {
  const [state, setState] = useState<State>(() => initial(id, kind));
  const current = state.id === id && state.kind === kind ? state : initial(id, kind);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!id) return;
    let live = true;
    artwork(id, kind).then(
      (bitmap) => live && setState({ id, kind, status: "ready", bitmap }),
      () => live && setState({ id, kind, status: "missing" }),
    );
    return () => {
      live = false;
    };
  }, [id, kind]);

  const bitmap = current.status === "ready" ? current.bitmap : null;
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el || !bitmap) return;
    const render = (w: number, h: number): void => {
      if (w < 1 || h < 1) return;
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      const ctx = el.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, w, h);
    };
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const box = entry.devicePixelContentBoxSize?.[0];
      if (box) render(box.inlineSize, box.blockSize);
      else {
        const dpr = window.devicePixelRatio || 1;
        render(Math.round(entry.contentRect.width * dpr), Math.round(entry.contentRect.height * dpr));
      }
    });
    try {
      ro.observe(el, { box: "device-pixel-content-box" });
    } catch {
      ro.observe(el);
    }
    return () => ro.disconnect();
  }, [bitmap]);

  const classes = ["kit-art", className].filter(Boolean).join(" ");
  return (
    <div className={classes} data-kind={kind} data-state={current.status} role="img" aria-label={title}>
      {current.status === "missing" ? (
        kind === "poster" ? (
          <span className="kit-art-tile" aria-hidden="true">
            <span className="kit-art-title">{title}</span>
          </span>
        ) : null
      ) : (
        <>
          <span className="kit-art-skeleton" aria-hidden="true">
            <span>
              <span />
              <span />
            </span>
          </span>
          <canvas ref={canvas} className="kit-art-canvas" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

function initial(id: ArtworkId | null, kind: ArtKind): State {
  if (!id) return { id, kind, status: "missing" };
  const bitmap = peekArtwork(id, kind);
  return bitmap ? { id, kind, status: "ready", bitmap } : { id, kind, status: "painting" };
}

export function ArtworkSkeleton({ kind = "poster", className }: { kind?: ArtKind; className?: string }): ReactNode {
  return (
    <div className={["kit-art", className].filter(Boolean).join(" ")} data-kind={kind} data-state="painting" aria-hidden="true">
      <span className="kit-art-skeleton">
        <span>
          <span />
          <span />
        </span>
      </span>
    </div>
  );
}

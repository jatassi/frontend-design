import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { outgrown, paintSize, type ArtSize } from "./paint";
import { artwork, peekAnyArtwork, peekArtwork, titleCardArtwork, trackImage } from "./store";
import { imageSource, type ArtKind, type ArtworkId } from "./types";

export interface ArtworkProps {
  id: ArtworkId | null;
  title: string;
  kind?: ArtKind | undefined;
  className?: string | undefined;
}

type Status = "painting" | "ready" | "missing";

interface Shown {
  name: string;
  bitmap: ImageBitmap;
}

const nameOf = (id: ArtworkId | null, title: string): string => id ?? `title:${title}`;

function useArtSize(el: HTMLElement | null): { size: ArtSize | null; near: boolean } {
  const [size, setSize] = useState<ArtSize | null>(null);
  const [near, setNear] = useState(false);
  useLayoutEffect(() => {
    if (!el) return;
    const take = (w: number, h: number): void => {
      if (w < 1 || h < 1) return;
      const want = paintSize(w, h, window.devicePixelRatio);
      setSize((have) => (outgrown(have, want) ? want : have));
    };
    const box = el.getBoundingClientRect();
    take(box.width, box.height);
    const ro = new ResizeObserver(([entry]) => entry && take(entry.contentRect.width, entry.contentRect.height));
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => entry && setNear(entry.isIntersecting), { rootMargin: "320px" });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [el]);
  return { size, near };
}

const skeleton = (
  <span className="kit-art-skeleton" aria-hidden="true">
    <span>
      <span />
      <span />
    </span>
  </span>
);

const classesOf = (className: string | undefined): string => ["kit-art", className].filter(Boolean).join(" ");

export function Artwork(props: ArtworkProps): ReactNode {
  const src = props.id === null ? null : imageSource(props.id);
  const [broken, setBroken] = useState<string | null>(null);
  if (src === null) return <PaintedArt {...props} />;
  if (broken === src) return <PaintedArt {...props} id={null} />;
  return <ImageArt {...props} src={src} onBroken={() => setBroken(src)} />;
}

function ImageArt({ src, title, kind = "poster", className, onBroken }: ArtworkProps & { src: string; onBroken: () => void }): ReactNode {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const image = useRef<HTMLImageElement>(null);
  const { near } = useArtSize(el);
  const [loaded, setLoaded] = useState<string | null>(null);

  useLayoutEffect(() => {
    const img = image.current;
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) setLoaded(src);
    else trackImage(img);
  }, [src, near]);

  return (
    <div ref={setEl} className={classesOf(className)} data-kind={kind} data-state={loaded === src ? "ready" : "painting"} role="img" aria-label={title}>
      {skeleton}
      {near && <img ref={image} className="kit-art-canvas kit-art-image" src={src} alt="" crossOrigin="anonymous" decoding="async" onLoad={() => setLoaded(src)} onError={onBroken} />}
    </div>
  );
}

function PaintedArt({ id, title, kind = "poster", className }: ArtworkProps): ReactNode {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { size, near } = useArtSize(el);
  const name = nameOf(id, title);
  const titled = id === null && kind === "poster";
  const [shown, setShown] = useState<Shown | null>(() => {
    const bitmap = peekAnyArtwork(name, kind);
    return bitmap ? { name, bitmap } : null;
  });
  const [missing, setMissing] = useState<string | null>(null);
  const current = shown?.name === name ? shown.bitmap : null;
  const w = size?.w ?? 0;
  const h = size?.h ?? 0;

  useEffect(() => {
    if (!near || w < 1 || (id === null && !titled)) return;
    const want = { w, h };
    const hit = id ? peekArtwork(id, kind, want) : undefined;
    if (hit) {
      setShown({ name, bitmap: hit });
      return;
    }
    let live = true;
    const job = id ? artwork(id, kind, want) : titleCardArtwork(title, want);
    job.then(
      (bitmap) => live && setShown({ name, bitmap }),
      () => {
        if (!live) return;
        if (kind === "poster" && id) titleCardArtwork(title, want).then((bitmap) => live && setShown({ name, bitmap }), () => live && setMissing(name));
        else setMissing(name);
      },
    );
    return () => {
      live = false;
    };
  }, [id, kind, title, name, titled, near, w, h]);

  useLayoutEffect(() => {
    const c = canvas.current;
    if (!c || !current || w < 1) return;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(current, 0, 0, w, h);
  }, [current, w, h]);

  const status: Status = current ? "ready" : missing === name || (id === null && !titled) ? "missing" : "painting";
  return (
    <div ref={setEl} className={classesOf(className)} data-kind={kind} data-state={status} role="img" aria-label={title}>
      {status === "missing" ? null : (
        <>
          {skeleton}
          <canvas ref={canvas} className="kit-art-canvas" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

export function ArtworkSkeleton({ kind = "poster", className }: { kind?: ArtKind | undefined; className?: string | undefined }): ReactNode {
  return (
    <div className={classesOf(className)} data-kind={kind} data-state="painting" aria-hidden="true">
      {skeleton}
    </div>
  );
}

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Artwork } from "../../artwork/Artwork";
import { Chip } from "../../primitives/chip";
import { ArtPlane, useEnv, useSurface } from "../../stage/react";
import type { WorkLayout } from "../../variant";
import type { HeroView } from "./types";
import "./hero.css";

export interface WorkHeroProps {
  view: HeroView;
  layout: WorkLayout;
  actions?: ReactNode;
  plane?: boolean;
}

type Fit = "panel" | "top" | "screen";

const stageLayer = (): HTMLElement => document.querySelector(".kit-stage-css")?.parentElement ?? document.body;

function BarScrim(): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const material = useSurface(ref, { role: "scrim" });
  return createPortal(<div ref={ref} className="wk-scrim-bar" data-role="scrim" data-material={material} aria-hidden="true" />, document.body);
}

function TextScrim({ text }: { text: RefObject<HTMLElement | null> }): null {
  useSurface(text, { role: "scrim", motion: "scrolls" });
  return null;
}

export function WorkHero({ view, layout, actions, plane = true }: WorkHeroProps): ReactNode {
  const { device } = useEnv();
  const phone = device === "phone";
  const art = view.failed ? null : view.art;
  const fit: Fit | null = !plane || !art || layout === "poster" ? null : phone ? "top" : layout === "stage" ? "screen" : "panel";
  const hero = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = hero.current;
    const block = text.current;
    if (!el || !block || !fit) return;
    const root = document.documentElement.style;
    const place = (): void => root.setProperty("--wk-text-y", `${Math.round(block.getBoundingClientRect().top - el.getBoundingClientRect().top)}px`);
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    ro.observe(block);
    return () => {
      ro.disconnect();
      root.removeProperty("--wk-text-y");
    };
  }, [fit]);

  const artPlane =
    art && fit ? (
      <ArtPlane art={art} title={view.title} stage={layout === "stage"} under={text} className={`wk-plane wk-plane-${fit}`} />
    ) : null;

  return (
    <header ref={hero} className="wk-hero" data-layout={layout} data-plane={fit ?? undefined}>
      {fit === "panel" ? artPlane : artPlane ? createPortal(artPlane, stageLayer()) : null}
      {fit ? <TextScrim text={text} /> : null}
      {fit === "screen" || fit === "top" ? <BarScrim /> : null}
      {layout !== "stage" ? (
        <div className="wk-hero-poster">
          <Artwork id={view.art} title={view.title} kind="poster" />
        </div>
      ) : null}
      <div ref={text} className="wk-hero-text">
        <h2 className="wk-hero-title">{view.title}</h2>
        <p className="wk-hero-facts">{view.facts}</p>
        {view.chips.length > 0 ? (
          <div className="wk-hero-chips">
            {view.chips.map((c) => (
              <Chip key={c.label} status={c.tone} dot={c.tone === "run"}>
                {c.label}
              </Chip>
            ))}
          </div>
        ) : null}
        {view.overview ? <p className="wk-hero-overview">{view.overview}</p> : null}
        {actions ? <div className="wk-hero-actions">{actions}</div> : null}
      </div>
    </header>
  );
}

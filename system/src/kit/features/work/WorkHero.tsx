import { useRef, type ReactNode } from "react";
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

const dimOver = 280;
const dimTo = 0.65;

function StageScrim(): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const material = useSurface(ref, { role: "scrim" });
  return createPortal(<div ref={ref} className="wk-scrim" data-role="scrim" data-material={material} aria-hidden="true" />, document.body);
}

export function WorkHero({ view, layout, actions, plane = true }: WorkHeroProps): ReactNode {
  const { device } = useEnv();
  const phone = device === "phone";
  const art = view.failed ? null : view.art;
  const fit: Fit | null = !plane || !art || layout === "poster" ? null : layout === "stage" ? "screen" : phone ? "top" : "panel";

  const artPlane =
    art && fit ? (
      <ArtPlane
        art={art}
        title={view.title}
        stage={layout === "stage"}
        fade={fit === "screen" ? undefined : phone ? 200 : 140}
        scroll={{ target: phone ? "window" : "scroller", distance: dimOver, to: dimTo }}
        className={`wk-plane wk-plane-${fit}`}
      />
    ) : null;

  return (
    <header className="wk-hero" data-layout={layout} data-plane={fit ?? undefined}>
      {fit === "panel" ? artPlane : artPlane ? createPortal(artPlane, document.body) : null}
      {fit === "screen" && !phone ? <StageScrim /> : null}
      {layout !== "stage" ? (
        <div className="wk-hero-poster">
          <Artwork id={view.art} title={view.title} kind="poster" />
        </div>
      ) : null}
      <div className="wk-hero-text">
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

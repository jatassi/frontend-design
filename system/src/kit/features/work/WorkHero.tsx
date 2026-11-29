import type { ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import { Chip } from "../../primitives/chip";
import type { HeroView } from "./types";
import "./hero.css";

export interface WorkHeroProps {
  view: HeroView;
  actions?: ReactNode;
}

export function WorkHero({ view, actions }: WorkHeroProps): ReactNode {
  return (
    <header className="wk-hero">
      <div className="wk-hero-poster">
        <Artwork id={view.art} title={view.title} kind="poster" />
      </div>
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

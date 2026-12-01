import type { ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import { Chip } from "../../primitives/chip";
import type { HeroView } from "./types";

export interface WorkHeroProps {
  view: HeroView;
  actions?: ReactNode;
  /**
   * The title's heading level: 1 for the page's own heading, 2 (the default)
   * inside a page that has one, or null for a page whose bar already names
   * it, which shows the title and hides it from assistive technology.
   */
  titleLevel?: 1 | 2 | null | undefined;
  /** The chips' list name, such as "Download status". */
  chipsLabel?: string | undefined;
}

function Title({ level, title }: { level: 1 | 2 | null; title: string }): ReactNode {
  if (level === null) {
    return (
      <p className="wk-hero-title" aria-hidden="true">
        {title}
      </p>
    );
  }
  const Heading = level === 1 ? "h1" : "h2";
  return <Heading className="wk-hero-title">{title}</Heading>;
}

export function WorkHero({ view, actions, titleLevel = 2, chipsLabel }: WorkHeroProps): ReactNode {
  return (
    <header className="wk-hero">
      <div className="wk-hero-poster">
        <Artwork id={view.art} title={view.title} kind="poster" />
      </div>
      <div className="wk-hero-text">
        <Title level={titleLevel} title={view.title} />
        <p className="wk-hero-facts">{view.facts}</p>
        {view.chips.length > 0 ? (
          <ul className="wk-hero-chips" aria-label={chipsLabel}>
            {view.chips.map((c) => (
              <li key={c.label}>
                <Chip status={c.tone} dot={c.tone === "run"}>
                  {c.label}
                </Chip>
              </li>
            ))}
          </ul>
        ) : null}
        {view.overview ? <p className="wk-hero-overview">{view.overview}</p> : null}
        {actions ? <div className="wk-hero-actions">{actions}</div> : null}
      </div>
    </header>
  );
}

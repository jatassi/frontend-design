import type { MouseEvent, ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import { EpisodeStrip } from "./EpisodeStrip";
import type { CellStatus, PosterView } from "./types";
import "./poster.css";

export interface PosterProps {
  view: PosterView;
  href: string;
  onOpen?: () => void;
}

const marked: Partial<Record<CellStatus, CellStatus>> = { failed: "failed", downloading: "downloading", importing: "importing", converting: "converting" };

export function Poster({ view, href, onOpen }: PosterProps): ReactNode {
  const mark = marked[view.status];
  const open = (e: MouseEvent<HTMLAnchorElement>): void => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    onOpen?.();
  };
  return (
    <a className="wk-poster" href={href} onClick={open} data-press="" aria-label={`${view.title}, ${view.year}, ${view.count}`}>
      <span className="wk-poster-art">
        <Artwork id={view.art} title={view.title} kind="poster" />
      </span>
      <EpisodeStrip size="sm" groups={view.strip} label={view.count} className="wk-poster-strip" />
      <span className="wk-poster-text" aria-hidden="true">
        <span className="wk-poster-title">{view.title}</span>
        <span className="wk-poster-meta">
          {mark ? <span className="wk-dot" data-status={mark} /> : null}
          <span>{view.count}</span>
        </span>
      </span>
    </a>
  );
}

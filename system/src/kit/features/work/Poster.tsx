import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import type { PosterView } from "./types";
import "./poster.css";

export const posterStatuses = ["line", "mark", "edge", "fade"] as const;
export type PosterStatus = (typeof posterStatuses)[number];

export interface PosterProps {
  view: PosterView;
  href: string;
  onOpen?: () => void;
  status?: PosterStatus;
}

const percent = (p: number): string => `${Math.floor(p * 100)}%`;

function Fold({ shown, children }: { shown: "rest" | "more"; children: ReactNode }): ReactNode {
  return (
    <span className="wk-fold" data-shown={shown}>
      <span>{children}</span>
    </span>
  );
}

function Mark({ view }: { view: PosterView }): ReactNode {
  const value = view.progress ?? view.met;
  return (
    <span className="wk-mark" aria-hidden="true">
      {view.tone === "failed" ? (
        <span className="wk-mark-dot" />
      ) : (
        <svg className="wk-mark-ring" viewBox="0 0 12 12">
          <circle cx="6" cy="6" r="4.4" pathLength="100" />
          <circle cx="6" cy="6" r="4.4" pathLength="100" style={{ strokeDashoffset: 100 - value * 100 }} />
        </svg>
      )}
      {view.progress !== null ? <Fold shown="rest">{percent(view.progress)}</Fold> : null}
      {view.line ? <Fold shown="more">{view.line}</Fold> : null}
    </span>
  );
}

function Edge(): ReactNode {
  return (
    <span className="wk-edge" aria-hidden="true">
      <span className="wk-edge-line">
        <span data-part="met" />
        <span data-part="moving">
          <span />
        </span>
        <span data-part="failed" />
      </span>
    </span>
  );
}

export function Poster({ view, href, onOpen, status = "line" }: PosterProps): ReactNode {
  const open = (e: MouseEvent<HTMLAnchorElement>): void => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    onOpen?.();
  };
  const shares = {
    "--met": view.met,
    "--moving": view.moving,
    "--failed": view.failed,
    "--p": view.progress ?? 1,
    "--lit": view.met + view.moving * (view.progress ?? 0),
  } as CSSProperties;
  return (
    <a className="wk-poster" href={href} onClick={open} data-press="" data-status={status} data-tone={view.tone} style={shares} aria-label={view.label}>
      <span className="wk-poster-art">
        <Artwork id={view.art} title={view.title} kind="poster" />
        {status === "edge" ? <Edge /> : null}
        {status === "mark" ? <Mark view={view} /> : null}
      </span>
      <span className="wk-poster-text" aria-hidden="true">
        <span className="wk-poster-title">{view.title}</span>
        {status === "mark" ? null : (
          <span className="wk-poster-line">
            <span>
              <span className="wk-poster-dot" />
              <span className="wk-poster-word">{view.line}</span>
            </span>
          </span>
        )}
      </span>
    </a>
  );
}

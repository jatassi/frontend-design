import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import type { MouseEvent, ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import type { PosterView } from "./types";

export interface PosterProps {
  view: PosterView;
  /** The link target. Leave it out when `render` is a link that sets its own. */
  href?: string | undefined;
  onOpen?: (() => void) | undefined;
  markEdge?: "top" | "bottom" | undefined;
  /** The link element, such as a router's link with its own props. The kit's props merge into it. */
  render?: RenderProp | undefined;
}

const percent = (p: number): string => `${Math.floor(p * 100)}%`;

function Fold({ shown, children }: { shown: "rest" | "more" | "both"; children: ReactNode }): ReactNode {
  return (
    <span className="wk-fold" data-shown={shown}>
      <span>{children}</span>
    </span>
  );
}

function Mark({ view }: { view: PosterView }): ReactNode {
  const value = view.progress ?? view.met;
  const failed = view.tone === "failed";
  const empty = !failed && view.progress === null && view.met === 0;
  const rest = failed ? view.line : view.progress !== null ? percent(view.progress) : null;
  const more = failed ? null : view.line;
  return (
    <span className="wk-mark" data-empty={empty || undefined} aria-hidden="true">
      {failed ? (
        <span className="wk-mark-dot" />
      ) : (
        <svg className="wk-mark-pie" viewBox="0 0 12 12">
          <circle cx="6" cy="6" r="6" />
          <circle cx="6" cy="6" r="3" pathLength="100" style={{ strokeDashoffset: 100 - value * 100 }} />
        </svg>
      )}
      {rest ? <Fold shown={more ? "rest" : "both"}>{rest}</Fold> : null}
      {more ? <Fold shown="more">{more}</Fold> : null}
    </span>
  );
}

export function Poster({ view, href, onOpen, markEdge = "top", render }: PosterProps): ReactNode {
  const open = (e: MouseEvent<HTMLAnchorElement>): void => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    onOpen?.();
  };
  return renderElement(
    "a",
    {
      className: "wk-poster",
      href,
      onClick: open,
      "data-press": "",
      "data-tone": view.tone,
      "data-mark": markEdge,
      "aria-label": view.label,
      children: (
        <>
          <span className="wk-poster-art">
            <Artwork id={view.art} title={view.title} kind="poster" />
            <Mark view={view} />
          </span>
          <span className="wk-poster-title" aria-hidden="true">
            {view.title}
          </span>
        </>
      ),
    },
    render,
  );
}

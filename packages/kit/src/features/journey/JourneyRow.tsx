import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { useRef, type ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "../../primitives/alert-dialog";
import { Button, type ButtonSize } from "../../primitives/button";
import { Chip } from "../../primitives/chip";
import { DialogActions } from "../../primitives/dialog";
import { StatusMark } from "../../primitives/status-mark";
import { useEnv } from "../../stage/react";
import { StageTrack } from "./StageTrack";
import { Swap } from "./Swap";
import type { JourneyCopy, JourneyFailure, JourneyTone, JourneyView } from "./types";

/** Where a row's title leads. The link covers the whole row. */
export interface TitleLink {
  href?: string | undefined;
  /** The link element, such as a router's link. Its own props win over the kit's, so it can carry its own target and `href` can be left out. */
  link?: RenderProp | undefined;
  onOpen?: (() => void) | undefined;
}

export interface JourneyRowProps extends TitleLink {
  view: JourneyView;
  copy: JourneyCopy;
  flipKey?: string | undefined;
  onSearchAgain?: (() => void) | undefined;
  onBlocklist?: (() => void) | undefined;
}

export function useActionSize(): ButtonSize {
  return useEnv().device === "phone" ? "md" : "sm";
}

export function JourneyTitle({ title, href, link, onOpen }: { title: string } & TitleLink): ReactNode {
  if (href === undefined && link === undefined) return <span className="jr-title">{title}</span>;
  return renderElement("a", { className: "jr-title", href, onClick: onOpen, children: title }, link);
}

function Mark({ tone }: { tone: JourneyTone }): ReactNode {
  if (tone === "done") return <span className="jr-mark"><StatusMark status="ok" size={14} /></span>;
  if (tone === "failed") return <span className="jr-mark"><StatusMark status="bad" size={14} /></span>;
  if (tone === "wait") return <span className="jr-mark"><StatusMark status="warn" shape="dot" /></span>;
  return null;
}

export function Narration({ view }: { view: JourneyView }): ReactNode {
  return (
    <Swap swapKey={view.step}>
      <span className="jr-line" data-tone={view.tone}>
        <Mark tone={view.tone} />
        <span className="jr-text jr-text-full">{view.line}</span>
        <span className="jr-text jr-text-brief">{view.brief}</span>
      </span>
    </Swap>
  );
}

const release = (failure: JourneyFailure): ReactNode => <span className="jr-release">{failure.release}</span>;

function Blocklist({ failure, copy, onBlocklist, size }: { failure: JourneyFailure; copy: JourneyCopy; onBlocklist: () => void; size: ButtonSize }): ReactNode {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" size={size}>{copy.blocklist}</Button>} />
      <AlertDialogContent>
        <AlertDialogTitle>{copy.confirm.title}</AlertDialogTitle>
        <AlertDialogDescription>{copy.confirm.body(release(failure), failure.indexer)}</AlertDialogDescription>
        <DialogActions>
          <AlertDialogClose render={<Button>{copy.confirm.cancel}</Button>} />
          <AlertDialogClose render={<Button variant="danger-solid" onClick={onBlocklist}>{copy.blocklist}</Button>} />
        </DialogActions>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Failure({ open, failure, copy, onSearchAgain, onBlocklist }: { open: boolean; failure: JourneyFailure | null; copy: JourneyCopy; onSearchAgain?: (() => void) | undefined; onBlocklist?: (() => void) | undefined }): ReactNode {
  const shown = useRef<JourneyFailure | null>(failure);
  if (failure) shown.current = failure;
  const f = shown.current;
  const size = useActionSize();
  return (
    <div className="jr-more" data-open={open || undefined} aria-hidden={open ? undefined : true} inert={!open}>
      <div className="jr-more-in">
        <div className="jr-more-body">
          {f ? (
            <>
              <p className="jr-cause">{f.cause}</p>
              <p className="jr-window">
                {f.window}
                {f.blocklisted ? <Chip>{copy.blocklisted}</Chip> : null}
              </p>
              <p className="jr-from">{copy.source(release(f), f.indexer)}</p>
              <div className="jr-actions">
                {onSearchAgain ? (
                  <Button size={size} icon="retry" onClick={onSearchAgain}>
                    {copy.searchAgain}
                  </Button>
                ) : null}
                {onBlocklist && !f.blocklisted ? <Blocklist failure={f} copy={copy} onBlocklist={onBlocklist} size={size} /> : null}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function JourneyRow({ view, copy, flipKey = view.key, href, link, onOpen, onSearchAgain, onBlocklist }: JourneyRowProps): ReactNode {
  const open = view.tone === "failed" && view.failure !== null;
  return (
    <div className="jr" data-flip-key={flipKey} data-tone={view.tone} data-open={open || undefined}>
      <div className="jr-top">
        <Artwork className="jr-art" id={view.art} title={view.title} />
        <div className="jr-main">
          <JourneyTitle title={view.title} href={href} link={link} onOpen={onOpen} />
          <span className="jr-facts">{view.facts}</span>
        </div>
        <div className="jr-journey">
          <Narration view={view} />
          <StageTrack segments={view.track} />
        </div>
        <div className="jr-side">{view.node ? <Chip>{view.node}</Chip> : null}</div>
      </div>
      <Failure open={open} failure={view.failure} copy={copy} onSearchAgain={onSearchAgain} onBlocklist={onBlocklist} />
    </div>
  );
}

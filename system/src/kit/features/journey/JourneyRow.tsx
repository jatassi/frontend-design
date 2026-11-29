import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import { ms, reducedMotion } from "../../motion/timing";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "../../primitives/alert-dialog";
import { Button, type ButtonSize } from "../../primitives/button";
import { Chip } from "../../primitives/chip";
import { DialogActions } from "../../primitives/dialog";
import { StatusMark } from "../../primitives/status-mark";
import { useEnv } from "../../stage/react";
import { StageTrack } from "./StageTrack";
import { Swap } from "./Swap";
import type { JourneyFailure, JourneyTone, JourneyView } from "./types";
import "./journey.css";

export interface JourneyRowProps {
  view: JourneyView;
  flipKey?: string;
  href?: string;
  onOpen?: () => void;
  onSearchAgain?: () => void;
  onBlocklist?: () => void;
}

export function useActionSize(): ButtonSize {
  return useEnv().device === "phone" ? "md" : "sm";
}

export function JourneyTitle({ title, href, onOpen }: { title: string; href?: string | undefined; onOpen?: (() => void) | undefined }): ReactNode {
  return href ? (
    <a className="jr-title" href={href} onClick={onOpen}>
      {title}
    </a>
  ) : (
    <span className="jr-title">{title}</span>
  );
}

function Mark({ tone }: { tone: JourneyTone }): ReactNode {
  if (tone === "done") return <span className="jr-mark"><StatusMark status="ok" size={14} /></span>;
  if (tone === "failed") return <span className="jr-mark"><StatusMark status="bad" size={14} /></span>;
  if (tone === "wait") return <span className="jr-mark"><StatusMark status="warn" shape="dot" /></span>;
  return null;
}

export function Narration({ view }: { view: JourneyView }): ReactNode {
  return (
    <Swap swapKey={view.step} className="jr-narration">
      <span className="jr-line" data-tone={view.tone}>
        <Mark tone={view.tone} />
        <span className="jr-text jr-text-full">{view.line}</span>
        <span className="jr-text jr-text-brief">{view.brief}</span>
      </span>
    </Swap>
  );
}

export function JourneyCell({ view }: { view: JourneyView }): ReactNode {
  return (
    <div className="jr-journey">
      <Narration view={view} />
      <StageTrack segments={view.track} />
    </div>
  );
}

function Blocklist({ failure, onBlocklist, size }: { failure: JourneyFailure; onBlocklist: () => void; size: ButtonSize }): ReactNode {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" size={size}>Blocklist release</Button>} />
      <AlertDialogContent>
        <AlertDialogTitle>Blocklist this Release?</AlertDialogTitle>
        <AlertDialogDescription>
          SlipStream won't grab <span className="jr-release">{failure.release}</span> from {failure.indexer} again. The failed download stays in Pending imports.
        </AlertDialogDescription>
        <DialogActions>
          <AlertDialogClose render={<Button>Cancel</Button>} />
          <AlertDialogClose render={<Button variant="danger-solid" onClick={onBlocklist}>Blocklist release</Button>} />
        </DialogActions>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Failure({ open, failure, onSearchAgain, onBlocklist }: { open: boolean; failure: JourneyFailure | null; onSearchAgain?: (() => void) | undefined; onBlocklist?: (() => void) | undefined }): ReactNode {
  const shown = useRef<JourneyFailure | null>(failure);
  if (failure) shown.current = failure;
  const body = useRef<HTMLDivElement>(null);
  const was = useRef(open);
  useLayoutEffect(() => {
    if (was.current === open) return;
    was.current = open;
    const el = body.current;
    if (!el || !reducedMotion()) return;
    el.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }], { duration: ms.label, easing: "ease" });
  }, [open]);
  const f = shown.current;
  const size = useActionSize();
  return (
    <div className="jr-more" data-open={open || undefined} aria-hidden={open ? undefined : true} inert={!open}>
      <div className="jr-more-in">
        <div ref={body} className="jr-more-body">
          {f ? (
            <>
              <p className="jr-cause">{f.cause}</p>
              <p className="jr-window">
                {f.window}
                {f.blocklisted ? <Chip>Release blocklisted</Chip> : null}
              </p>
              <p className="jr-from">
                <span className="jr-release">{f.release}</span> from {f.indexer}
              </p>
              <div className="jr-actions">
                {onSearchAgain ? (
                  <Button variant="ink" size={size} icon="retry" onClick={onSearchAgain}>
                    Search again
                  </Button>
                ) : null}
                {onBlocklist && !f.blocklisted ? <Blocklist failure={f} onBlocklist={onBlocklist} size={size} /> : null}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function JourneyRow({ view, flipKey = view.key, href, onOpen, onSearchAgain, onBlocklist }: JourneyRowProps): ReactNode {
  const open = view.tone === "failed" && view.failure !== null;
  return (
    <div className="jr" data-flip-key={flipKey} data-tone={view.tone} data-open={open || undefined}>
      <div className="jr-top">
        <Artwork className="jr-art" id={view.art} title={view.title} />
        <div className="jr-main">
          <JourneyTitle title={view.title} href={href} onOpen={onOpen} />
          <span className="jr-facts">{view.facts}</span>
        </div>
        <JourneyCell view={view} />
        <div className="jr-side">{view.node ? <Chip>{view.node}</Chip> : null}</div>
      </div>
      <Failure open={open} failure={view.failure} onSearchAgain={onSearchAgain} onBlocklist={onBlocklist} />
    </div>
  );
}

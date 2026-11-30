import { useState, type ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import type { ArtworkId } from "../../artwork/types";
import { Button } from "../../primitives/button";
import { Chip } from "../../primitives/chip";
import { Field, Textarea } from "../../primitives/field";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "../../primitives/popover";
import { JourneyTitle, Narration, useActionSize } from "../journey/JourneyRow";
import { StageTrack } from "../journey/StageTrack";
import { Swap } from "../journey/Swap";
import type { JourneyView } from "../journey/types";

export type RequestState = { kind: "pending" } | { kind: "approved"; journey: JourneyView } | { kind: "denied"; reason: string };

export interface RequestView {
  key: string;
  title: string;
  art: ArtworkId | null;
  facts: string;
  requester: string;
  asked: string;
  limit: string;
  state: RequestState;
}

export interface RequestRowProps {
  view: RequestView;
  flipKey?: string | undefined;
  href?: string | undefined;
  onOpen?: (() => void) | undefined;
  onApprove?: (() => void) | undefined;
  onDeny?: ((reason: string) => void) | undefined;
}

function Deny({ view, onDeny }: { view: RequestView; onDeny: (reason: string) => void }): ReactNode {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const size = useActionSize();
  const first = view.requester.split(" ")[0] ?? view.requester;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="ghost" size={size}>Deny</Button>} />
      <PopoverContent className="rq-pop" side="bottom" align="end">
        <PopoverTitle>Deny {view.title}</PopoverTitle>
        <PopoverDescription>{first} sees the reason with the Request.</PopoverDescription>
        <form
          className="rq-form"
          onSubmit={(event) => {
            event.preventDefault();
            const text = reason.trim();
            if (!text) return;
            setOpen(false);
            onDeny(text);
          }}
        >
          <Field label="Reason">
            <Textarea value={reason} onChange={(e) => setReason(e.currentTarget.value)} rows={3} placeholder="Already in the library in 2160p." />
          </Field>
          <div className="rq-form-actions">
            <PopoverClose render={<Button size="sm">Cancel</Button>} />
            <Button variant="ink" size="sm" type="submit" disabled={reason.trim() === ""}>
              Deny request
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function Journey({ view }: { view: RequestView }): ReactNode {
  const s = view.state;
  if (s.kind === "approved")
    return (
      <span className="rq-cell" data-kind={s.kind}>
        <Narration view={s.journey} />
        <StageTrack segments={s.journey.track} />
      </span>
    );
  if (s.kind === "denied")
    return (
      <span className="rq-cell" data-kind={s.kind}>
        <span className="rq-line rq-strong">Denied</span>
        <span className="rq-note">{s.reason}</span>
      </span>
    );
  return (
    <span className="rq-cell" data-kind={s.kind}>
      <span className="rq-line">{view.asked}</span>
      <span className="rq-note">{view.limit}</span>
    </span>
  );
}

function Side({ view, onApprove, onDeny }: Pick<RequestRowProps, "view" | "onApprove" | "onDeny">): ReactNode {
  const size = useActionSize();
  const s = view.state;
  if (s.kind === "approved") return s.journey.node ? <Chip>{s.journey.node}</Chip> : <span />;
  if (s.kind === "denied") return <span />;
  return (
    <span className="rq-decide">
      {onDeny ? <Deny view={view} onDeny={onDeny} /> : null}
      {onApprove ? (
        <Button size={size} onClick={onApprove}>
          Approve
        </Button>
      ) : null}
    </span>
  );
}

export function RequestRow({ view, flipKey = view.key, href, onOpen, onApprove, onDeny }: RequestRowProps): ReactNode {
  return (
    <div className="jr rq" data-flip-key={flipKey} data-state={view.state.kind}>
      <div className="jr-top">
        <Artwork className="jr-art" id={view.art} title={view.title} />
        <div className="jr-main">
          <JourneyTitle title={view.title} href={href} onOpen={onOpen} />
          <span className="jr-facts">{view.facts}</span>
        </div>
        <div className="jr-journey">
          <Swap swapKey={view.state.kind}>
            <Journey view={view} />
          </Swap>
        </div>
        <div className="jr-side">
          <Swap swapKey={view.state.kind} className="rq-side">
            <Side view={view} onApprove={onApprove} onDeny={onDeny} />
          </Swap>
        </div>
      </div>
    </div>
  );
}

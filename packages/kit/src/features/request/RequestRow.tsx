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

export interface RequestCopy {
  approve: string;
  deny: string;
  denied: string;
  denyForm: {
    title: (view: RequestView) => string;
    note: (view: RequestView) => string;
    reason: string;
    placeholder: string;
    cancel: string;
    submit: string;
  };
}

export interface RequestRowProps {
  view: RequestView;
  copy: RequestCopy;
  flipKey?: string | undefined;
  href?: string | undefined;
  onOpen?: (() => void) | undefined;
  onApprove?: (() => void) | undefined;
  onDeny?: ((reason: string) => void) | undefined;
}

function Deny({ view, copy, onDeny }: { view: RequestView; copy: RequestCopy; onDeny: (reason: string) => void }): ReactNode {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const size = useActionSize();
  const form = copy.denyForm;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="ghost" size={size}>{copy.deny}</Button>} />
      <PopoverContent className="rq-pop" side="bottom" align="end">
        <PopoverTitle>{form.title(view)}</PopoverTitle>
        <PopoverDescription>{form.note(view)}</PopoverDescription>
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
          <Field label={form.reason}>
            <Textarea value={reason} onChange={(e) => setReason(e.currentTarget.value)} rows={3} placeholder={form.placeholder} />
          </Field>
          <div className="rq-form-actions">
            <PopoverClose render={<Button size="sm">{form.cancel}</Button>} />
            <Button variant="ink" size="sm" type="submit" disabled={reason.trim() === ""}>
              {form.submit}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function Journey({ view, copy }: { view: RequestView; copy: RequestCopy }): ReactNode {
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
        <span className="rq-line rq-strong">{copy.denied}</span>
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

function Side({ view, copy, onApprove, onDeny }: Pick<RequestRowProps, "view" | "copy" | "onApprove" | "onDeny">): ReactNode {
  const size = useActionSize();
  const s = view.state;
  if (s.kind === "approved") return s.journey.node ? <Chip>{s.journey.node}</Chip> : <span />;
  if (s.kind === "denied") return <span />;
  return (
    <span className="rq-decide">
      {onDeny ? <Deny view={view} copy={copy} onDeny={onDeny} /> : null}
      {onApprove ? (
        <Button size={size} onClick={onApprove}>
          {copy.approve}
        </Button>
      ) : null}
    </span>
  );
}

export function RequestRow({ view, copy, flipKey = view.key, href, onOpen, onApprove, onDeny }: RequestRowProps): ReactNode {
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
            <Journey view={view} copy={copy} />
          </Swap>
        </div>
        <div className="jr-side">
          <Swap swapKey={view.state.kind} className="rq-side">
            <Side view={view} copy={copy} onApprove={onApprove} onDeny={onDeny} />
          </Swap>
        </div>
      </div>
    </div>
  );
}

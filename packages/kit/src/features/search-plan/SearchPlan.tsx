import { useRef, useState, type ReactNode } from "react";
import { Icon } from "../../icons";
import { MorphText } from "../../motion/MorphText";
import { useFlipList } from "../../motion/flip";
import { Button, IconButton } from "../../primitives/button";
import { Spinner } from "../../primitives/spinner";
import { Checkbox } from "../../primitives/checkbox";
import { Chip } from "../../primitives/chip";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../../primitives/collapsible";
import { Sheet, SheetClose, SheetContent } from "../../primitives/sheet";
import { StatusMark, type Status } from "../../primitives/status-mark";
import { Light } from "../../light";
import type { IndexerState, PlanRelease, PlanView, SearchPlanCopy } from "./types";

export interface SearchPlanProps {
  copy: SearchPlanCopy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: PlanView | null;
  onGrab: (ids: readonly string[]) => void;
}

const indexerMark: Record<IndexerState, Status> = { searching: "run", found: "ok", none: "wait", limit: "warn" };

function Title({ text }: { text: string }): ReactNode {
  const cut = Math.max(0, text.length - 14);
  return (
    <span className="sp-title" title={text}>
      <span className="sp-title-a">{text.slice(0, cut)}</span>
      <span className="sp-title-b">{text.slice(cut)}</span>
    </span>
  );
}

function Release({ r, copy, picked, onPick, locked }: { r: PlanRelease; copy: SearchPlanCopy; picked?: boolean | undefined; onPick?: ((on: boolean) => void) | undefined; locked: boolean }): ReactNode {
  const pick = onPick !== undefined;
  return (
    <div className="sp-row" data-flip-key={r.id} data-rx="row">
      {pick ? (
        <Checkbox checked={picked === true} onCheckedChange={(on) => onPick(on === true)} disabled={locked} aria-label={copy.pick(r)} />
      ) : null}
      <div className="sp-row-main">
        <div className="sp-row-top">
          <Title text={r.title} />
          <Chip>{r.quality}</Chip>
        </div>
        <p className="sp-row-facts">
          {r.fills ? <span className="sp-fills">{r.fills}</span> : null}
          <span>{r.facts}</span>
          {r.freeleech ? <span className="sp-free">{copy.freeleech}</span> : null}
        </p>
        {r.why ? <p className="sp-row-why">{r.why}</p> : null}
        {r.verdict ? <p className="sp-row-verdict" data-refused={r.refused || undefined}>{r.verdict}</p> : null}
      </div>
    </div>
  );
}

function Body({ plan, copy, onGrab }: { plan: PlanView; copy: SearchPlanCopy; onGrab: (ids: readonly string[]) => void }): ReactNode {
  const [ticks, setTicks] = useState<ReadonlyMap<string, boolean>>(new Map());
  const picks = useRef<HTMLDivElement>(null);
  const others = useRef<HTMLDivElement>(null);
  useFlipList(picks);
  useFlipList(others);
  const locked = plan.status === "grabbing" || plan.status === "grabbed";
  const chosen = plan.picks.filter((r) => ticks.get(r.id) ?? true);
  const label = locked ? plan.button : copy.grab(chosen.length);
  const lead = plan.status === "grabbing" ? <Spinner /> : plan.status === "grabbed" ? <Icon name="check" size={14} /> : undefined;

  return (
    <div className="sp-body" data-status={plan.status}>
      <ul className="sp-indexers" aria-label={copy.indexers}>
        {plan.indexers.map((i) => (
          <li key={i.name} className="sp-indexer" data-state={i.state}>
            <StatusMark status={indexerMark[i.state]} size={16} />
            <b>{i.name}</b>
            <MorphText className="sp-indexer-line">{i.line}</MorphText>
          </li>
        ))}
      </ul>

      <section className="sp-plan" aria-label={copy.plan}>
        <h3 className="sp-plan-line">
          <MorphText>{plan.plan}</MorphText>
        </h3>
        <div ref={picks} className="sp-list" data-rx="card">
          {plan.picks.map((r) => (
            <Release
              key={r.id}
              r={r}
              copy={copy}
              picked={ticks.get(r.id) ?? true}
              locked={locked}
              onPick={(on) => setTicks((m) => new Map(m).set(r.id, on))}
            />
          ))}
        </div>
      </section>

      {plan.others.length > 0 ? (
        <Collapsible className="sp-fold">
          <CollapsibleTrigger className="sp-fold-toggle">{plan.fold}</CollapsibleTrigger>
          <CollapsiblePanel>
            <div ref={others} className="sp-list sp-others" data-rx="card">
              {plan.others.map((r) => (
                <Release key={r.id} r={r} copy={copy} locked={locked} />
              ))}
            </div>
          </CollapsiblePanel>
        </Collapsible>
      ) : null}

      <footer className="sp-foot">
        <span className="sp-foot-note">
          {plan.status === "grabbed" ? copy.grabbed : chosen.length === 0 ? copy.none : copy.picked(chosen.length, plan.picks.length)}
        </span>
        <Button
          variant="ink"
          lead={lead}
          morphKey={label}
          disabled={!locked && chosen.length === 0}
          aria-disabled={locked || undefined}
          onClick={() => {
            if (!locked && chosen.length > 0) onGrab(chosen.map((r) => r.id));
          }}
        >
          {label}
        </Button>
      </footer>
    </div>
  );
}

function useNewest(plan: PlanView | null): string {
  const seen = useRef<{ plan: string | null; ids: string[] }>({ plan: null, ids: [] });
  if (seen.current.plan !== (plan?.id ?? null)) seen.current = { plan: plan?.id ?? null, ids: [] };
  const picks = plan?.picks.map((r) => r.id) ?? [];
  const ids = [...picks, ...(plan?.others.map((r) => r.id) ?? [])];
  for (const id of ids) if (!seen.current.ids.includes(id)) seen.current.ids.push(id);
  const newest = seen.current.ids.findLast((id) => ids.includes(id));
  if (!newest) return ".sp-plan-line";
  return picks.includes(newest) ? `.sp-row[data-flip-key=${JSON.stringify(newest)}]` : ".sp-fold-toggle";
}

export function SearchPlan({ copy, open, onOpenChange, plan, onGrab }: SearchPlanProps): ReactNode {
  const searching = open && plan?.status === "streaming";
  const follow = useNewest(plan);
  return (
    <Sheet open={open} onOpenChange={onOpenChange} snapPoints={[1]} defaultSnapPoint={1}>
      <SheetContent
        className="sp-sheet"
        title={plan?.title ?? copy.title}
        handleLabel={copy.handle}
        description={plan ? <MorphText>{plan.narration}</MorphText> : undefined}
        actions={<SheetClose render={<IconButton icon="close" label={copy.close} size="sm" />} />}
      >
        <Light kind="alive" active={searching} follow={follow} className="sp-light" />
        {plan ? <Body key={plan.id} plan={plan} copy={copy} onGrab={onGrab} /> : null}
      </SheetContent>
    </Sheet>
  );
}

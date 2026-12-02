import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../../icons";
import { MorphText, useMorph } from "../../motion";
import { Button, Chip, IconButton, StandaloneCard, StatusMark } from "../../primitives";
import { Light } from "../../light";
import type { PairingCodeView, PairingCopy, PairingView, PairingWays, RoleGroupView } from "./types";

const chosenRoles = (groups: readonly RoleGroupView[], chosen: readonly string[]): readonly string[] =>
  groups.filter((g) => chosen.includes(g.group)).flatMap((g) => g.roles);

function CopyCode({ code, copy }: { code: string; copy: PairingCopy["code"] }): ReactNode {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(id);
  }, [copied]);
  const write = (): void => {
    void navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
  };
  return (
    <span className="pc-copy" data-copied={copied || undefined}>
      <IconButton key={copied ? "done" : "copy"} icon={copied ? "check" : "copy"} label={copied ? copy.copied : copy.copy} onClick={write} />
    </span>
  );
}

function Code({ code, used, expires, copy }: { code: string; used: boolean; expires?: string | undefined; copy: PairingCopy["code"] }): ReactNode {
  return (
    <div className="pc-code-block" data-used={used || undefined}>
      <span className="pc-label">{copy.label}</span>
      <div className="pc-code-row">
        <code className="pc-code" data-rx="text">{code}</code>
        {used ? null : <CopyCode code={code} copy={copy} />}
      </div>
      {expires ? <span className="pc-expires">{expires}</span> : null}
    </div>
  );
}

function Status({ mark, children }: { mark: "wait" | "run" | "ok"; children: string }): ReactNode {
  return (
    <p className="pc-status" data-rx="text">
      <span key={mark} className="pc-status-mark">
        <StatusMark status={mark} size={16} />
      </span>
      <MorphText className="pc-status-text">{children}</MorphText>
    </p>
  );
}

function Picker({ view, copy, onChoose }: { view: Extract<PairingView, { stage: "choosing" }>; copy: PairingCopy["choose"]; onChoose: (groups: readonly string[]) => void }): ReactNode {
  const [chosen, setChosen] = useState<readonly string[]>([]);
  return (
    <div className="pc-section">
      <b className="pc-ask">{view.line}</b>
      <ToggleGroup multiple aria-label={copy.groups} className="pc-groups" value={[...chosen]} onValueChange={setChosen}>
        {view.groups.map((g) => (
          <Toggle key={g.group} value={g.group} className="pc-group">
            {g.group}
          </Toggle>
        ))}
      </ToggleGroup>
      <p className="pc-summary" aria-live="polite">
        <MorphText>{copy.summary(view.node, chosenRoles(view.groups, chosen))}</MorphText>
      </p>
      <Button className="pc-action" disabled={chosen.length === 0} onClick={() => onChoose(chosen)}>
        {copy.add(view.node)}
      </Button>
    </div>
  );
}

function Ways({ ways }: { ways: PairingWays }): ReactNode {
  return (
    <ol className="pc-ways" aria-label={ways.label}>
      {ways.items.map((w) => (
        <li key={w.title} className="pc-way">
          <p>
            <b className="pc-way-title">{w.title}</b> {w.text}
          </p>
          {w.command ? <code className="pc-command">{w.command}</code> : null}
        </li>
      ))}
    </ol>
  );
}

const focusable = "input, textarea, select, button, a[href], [tabindex]";

function Address({ address }: { address: PairingAddress }): ReactNode {
  const [asked, setAsked] = useState(false);
  const shown = asked || address.open === true;
  const region = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (asked) region.current?.querySelector<HTMLElement>(focusable)?.focus();
  }, [asked]);
  if (!shown) {
    return (
      <Button variant="ghost" className="pc-address-ask" onClick={() => setAsked(true)}>
        {address.ask}
      </Button>
    );
  }
  return (
    <div ref={region} className="pc-address">
      {address.content}
    </div>
  );
}

function OpenCodes({ open }: { open: PairingOpenCodes }): ReactNode {
  if (open.codes.length === 0) return null;
  return (
    <div className="pc-codes">
      <p className="pc-codes-head">
        <b>{open.title}</b>
        <Chip variant="count">{open.codes.length}</Chip>
      </p>
      <ul className="pc-code-list" aria-label={open.title}>
        {open.codes.map((c) => (
          <li key={c.id} className="pc-open">
            <span className="pc-open-main">
              <span className="pc-open-title">{c.title}</span>
              <span className="pc-open-meta">{c.meta}</span>
              {c.error ? (
                <span className="pc-open-error">
                  <StatusMark status="bad" size={14} />
                  <span>{c.error}</span>
                </span>
              ) : null}
            </span>
            <Button size="sm" aria-label={c.revoke} pendingLabel={open.revoke} onClick={() => open.onRevoke(c.id)}>
              {open.revoke}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Body({ view, copy, onStart, onChoose, address }: PairingCardProps): ReactNode {
  switch (view.stage) {
    case "idle":
      return (
        <div className="pc-section pc-idle">
          <span className="pc-tile" aria-hidden="true">
            <Icon name="nodes" />
          </span>
          <p className="pc-lead">{copy.idle.lead(view.host)}</p>
          <Button className="pc-action" icon="plus" onClick={onStart} disabled={!onStart} pendingLabel={copy.idle.start}>
            {copy.idle.start}
          </Button>
        </div>
      );
    case "loading":
      return (
        <div className="pc-section">
          <Status mark="run">{view.line}</Status>
        </div>
      );
    case "unshown":
    case "expired":
    case "revoked":
      return (
        <div className="pc-section pc-closed">
          <p className="pc-lead">{view.line}</p>
          <Button className="pc-action" onClick={onStart} disabled={!onStart} pendingLabel={view.renew}>
            {view.renew}
          </Button>
        </div>
      );
    case "waiting":
    case "dialing":
      return (
        <div className="pc-section">
          <Code code={view.code} used={view.stage === "dialing"} expires={view.stage === "waiting" ? view.expires : undefined} copy={copy.code} />
          {view.stage === "waiting" && view.ways ? <Ways ways={view.ways} /> : null}
          <Status mark={view.stage === "waiting" ? "wait" : "run"}>{view.line}</Status>
          {view.stage === "waiting" && address ? <Address address={address} /> : null}
        </div>
      );
    case "paired":
      return (
        <div className="pc-section pc-paired">
          <Status mark="ok">{view.line}</Status>
          <dl className="pc-facts">
            <div>
              <dt>{copy.facts.key}</dt>
              <dd className="pc-mono">{view.key}</dd>
            </div>
            <div>
              <dt>{copy.facts.link}</dt>
              <dd>{view.link}</dd>
            </div>
            {view.took === undefined ? null : (
              <div>
                <dt>{copy.facts.took}</dt>
                <dd>{view.took}</dd>
              </div>
            )}
          </dl>
        </div>
      );
    case "choosing":
      return (
        <>
          <p className="pc-done">
            <StatusMark status="ok" size={16} />
            <span>{copy.choose.paired(view.node)}</span>
          </p>
          <Picker key={view.node} view={view} copy={copy.choose} onChoose={(g) => onChoose?.(g)} />
        </>
      );
  }
}

/** The Join Codes that may still pair a Node, each with a revoke button. */
export interface PairingOpenCodes {
  title: string;
  /** The revoke button's visible label. Each code's `revoke` is its accessible name. */
  revoke: string;
  codes: readonly PairingCodeView[];
  /** Return a promise to show the button pending until it settles. */
  onRevoke: (id: string) => void | Promise<unknown>;
}

/** For a new Node that cannot reach the host: `content` (such as a form for its Node address) behind a button labelled `ask`. */
export interface PairingAddress {
  ask: string;
  /** Shows `content` without the button, such as while the host dials an address. */
  open?: boolean | undefined;
  content: ReactNode;
}

export interface PairingCardProps {
  view: PairingView;
  copy: PairingCopy;
  /** `card` (the default) is a standalone card with light, for open space. `plain` has no card and no light, for inside a dialog, a sheet or a float, which give it their title. */
  variant?: "card" | "plain" | undefined;
  /** Makes a Join Code, from `idle` or to replace an `unshown`, `expired` or `revoked` one. Return a promise to show the button pending until it settles. */
  onStart?: (() => void | Promise<unknown>) | undefined;
  onChoose?: ((groups: readonly string[]) => void) | undefined;
  /** Listed until a Node pairs. */
  openCodes?: PairingOpenCodes | undefined;
  /** Shown under the waiting line. */
  address?: PairingAddress | undefined;
}

export function PairingCard({ variant = "card", ...props }: PairingCardProps): ReactNode {
  const { view, openCodes } = props;
  const body = useRef<HTMLDivElement>(null);
  useMorph(body, view.stage);
  const listening = view.stage === "waiting" || view.stage === "dialing";
  const paired = view.stage === "paired" || view.stage === "choosing";
  const content = (
    <div ref={body} className="pc-body" data-variant={variant}>
      <Body {...props} />
      {openCodes && !paired ? <OpenCodes open={openCodes} /> : null}
    </div>
  );
  if (variant === "plain") return content;
  return (
    <Light kind={paired ? "precious" : "alive"} active={listening || paired} className="pc-light">
      <StandaloneCard title={props.copy.title} className="pc">
        {content}
      </StandaloneCard>
    </Light>
  );
}

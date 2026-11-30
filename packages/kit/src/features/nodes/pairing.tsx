import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../../icons";
import { MorphText, useMorph } from "../../motion";
import { Button, IconButton, StandaloneCard, StatusMark } from "../../primitives";
import { Light } from "../../light";
import type { PairingCopy, PairingView, RoleGroupView } from "./types";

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

function Body({ view, copy, onStart, onChoose }: PairingCardProps): ReactNode {
  switch (view.stage) {
    case "idle":
      return (
        <div className="pc-section pc-idle">
          <span className="pc-tile" aria-hidden="true">
            <Icon name="nodes" />
          </span>
          <p className="pc-lead">{copy.idle.lead(view.host)}</p>
          <Button className="pc-action" icon="plus" onClick={onStart} disabled={!onStart}>
            {copy.idle.start}
          </Button>
        </div>
      );
    case "waiting":
    case "dialing":
      return (
        <div className="pc-section">
          <Code code={view.code} used={view.stage === "dialing"} expires={view.stage === "waiting" ? view.expires : undefined} copy={copy.code} />
          <Status mark={view.stage === "waiting" ? "wait" : "run"}>{view.line}</Status>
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
            <div>
              <dt>{copy.facts.took}</dt>
              <dd>{view.took}</dd>
            </div>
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

export interface PairingCardProps {
  view: PairingView;
  copy: PairingCopy;
  onStart?: (() => void) | undefined;
  onChoose?: ((groups: readonly string[]) => void) | undefined;
}

export function PairingCard({ view, copy, onStart, onChoose }: PairingCardProps): ReactNode {
  const body = useRef<HTMLDivElement>(null);
  useMorph(body, view.stage);
  const listening = view.stage === "waiting" || view.stage === "dialing";
  const paired = view.stage === "paired" || view.stage === "choosing";
  return (
    <Light kind={paired ? "precious" : "alive"} active={listening || paired} className="pc-light">
      <StandaloneCard title={copy.title} className="pc">
        <div ref={body} className="pc-body">
          <Body view={view} copy={copy} onStart={onStart} onChoose={onChoose} />
        </div>
      </StandaloneCard>
    </Light>
  );
}

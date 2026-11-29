import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../../icons";
import { MorphText, useMorph } from "../../motion";
import { Button, IconButton, StandaloneCard, StatusMark } from "../../primitives";
import { Light } from "../../stage/react";
import type { PairingView, RoleGroupView } from "./types";
import "./nodes.css";

function list(words: readonly string[]): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

export function roleSummary(node: string, groups: readonly RoleGroupView[], chosen: readonly string[]): string {
  const roles = groups.filter((g) => chosen.includes(g.group)).flatMap((g) => g.roles);
  return roles.length === 0 ? "Pick at least one Role Group." : `${node} runs ${list(roles)}.`;
}

function CopyCode({ code }: { code: string }): ReactNode {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = (): void => {
    try {
      void navigator.clipboard?.writeText(code).catch(() => {});
    } catch {
      return;
    }
    setCopied(true);
  };
  return (
    <span className="pc-copy" data-copied={copied || undefined}>
      <IconButton key={copied ? "done" : "copy"} icon={copied ? "check" : "copy"} label={copied ? "Copied" : "Copy join code"} onClick={copy} />
    </span>
  );
}

function Code({ code, used, expires }: { code: string; used: boolean; expires?: string }): ReactNode {
  return (
    <div className="pc-code-block" data-used={used || undefined}>
      <span className="pc-label">Join Code</span>
      <div className="pc-code-row">
        <code className="pc-code">{code}</code>
        {used ? null : <CopyCode code={code} />}
      </div>
      {expires ? <span className="pc-expires">{expires}</span> : null}
    </div>
  );
}

function Status({ mark, children }: { mark: "wait" | "run" | "ok"; children: string }): ReactNode {
  return (
    <p className="pc-status" data-mark={mark}>
      <span key={mark} className="pc-status-mark">
        <StatusMark status={mark} size={16} />
      </span>
      <MorphText className="pc-status-text">{children}</MorphText>
    </p>
  );
}

function Picker({ view, onChoose }: { view: Extract<PairingView, { stage: "choosing" }>; onChoose: (groups: readonly string[]) => void }): ReactNode {
  const [chosen, setChosen] = useState<readonly string[]>([]);
  return (
    <div className="pc-section pc-picker">
      <b className="pc-ask">{view.line}</b>
      <ToggleGroup multiple aria-label="Role Groups" className="pc-groups" value={[...chosen]} onValueChange={(v) => setChosen(v)}>
        {view.groups.map((g) => (
          <Toggle key={g.group} value={g.group} className="pc-group">
            {g.group}
          </Toggle>
        ))}
      </ToggleGroup>
      <p className="pc-summary" aria-live="polite">
        <MorphText>{roleSummary(view.node, view.groups, chosen)}</MorphText>
      </p>
      <Button variant="ink" className="pc-action" disabled={chosen.length === 0} onClick={() => onChoose(chosen)}>
        {`Add ${view.node}`}
      </Button>
    </div>
  );
}

function Body({ view, onStart, onChoose }: PairingCardProps): ReactNode {
  switch (view.stage) {
    case "idle":
      return (
        <div className="pc-section pc-idle">
          <span className="pc-tile" aria-hidden="true">
            <Icon name="nodes" />
          </span>
          <p className="pc-lead">Start SlipStream on the new machine and enter a Join Code there. It pairs with {view.host}, then you choose its Roles.</p>
          <Button className="pc-action" icon="plus" onClick={onStart} disabled={!onStart}>
            Create join code
          </Button>
        </div>
      );
    case "waiting":
    case "dialing":
      return (
        <div className="pc-section">
          <Code code={view.code} used={view.stage === "dialing"} expires={view.stage === "waiting" ? view.expires : undefined} />
          <Status mark={view.stage === "waiting" ? "wait" : "run"}>{view.line}</Status>
        </div>
      );
    case "paired":
      return (
        <div className="pc-section pc-paired">
          <Status mark="ok">{view.line}</Status>
          <dl className="pc-facts">
            <div>
              <dt>Key</dt>
              <dd className="pc-mono">{view.key}</dd>
            </div>
            <div>
              <dt>Link</dt>
              <dd>{view.link}</dd>
            </div>
            <div>
              <dt>Took</dt>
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
            <span>{`${view.node} paired`}</span>
          </p>
          <Picker key={view.node} view={view} onChoose={(g) => onChoose?.(g)} />
        </>
      );
  }
}

export interface PairingCardProps {
  view: PairingView;
  onStart?: () => void;
  onChoose?: (groups: readonly string[]) => void;
  className?: string;
}

export function PairingCard({ view, onStart, onChoose, className }: PairingCardProps): ReactNode {
  const body = useRef<HTMLDivElement>(null);
  useMorph(body, view.stage);
  const listening = view.stage === "waiting" || view.stage === "dialing";
  const paired = view.stage === "paired" || view.stage === "choosing";
  return (
    <Light kind="alive" shape="rim" active={listening} className={className ? `pc-light ${className}` : "pc-light"}>
      <Light kind="precious" shape="rim" active={paired} className="pc-light-in">
        <StandaloneCard title="Pair a Node" className="pc">
          <div ref={body} className="pc-body" data-stage={view.stage}>
            <Body view={view} onStart={onStart} onChoose={onChoose} />
          </div>
        </StandaloneCard>
      </Light>
    </Light>
  );
}

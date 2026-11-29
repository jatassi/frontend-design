import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { ease, ms, MorphText, reducedMotion, useFlipList, useMorph } from "../../motion";
import { Chip, StatusMark, Tooltip, Tray, TrayRow, type Status } from "../../primitives";
import { Narration } from "./narration";
import { usePresence } from "./presence";
import type { NodeRowView, NodeStanding, RoleChipView } from "./types";
import "./nodes.css";

const lamp: Record<NodeStanding, Status> = {
  online: "ok",
  reconnecting: "run",
  offline: "run",
  lapsed: "bad",
  restarting: "info",
};

const roleKey = (r: RoleChipView): string => r.key;

function RoleChip({ role, leaving, live, onGone }: { role: RoleChipView; leaving: boolean; live: RefObject<boolean>; onGone: (key: string) => void }): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !live.current) return;
    const w = el.offsetWidth;
    el.animate(
      reducedMotion()
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { width: "0px", marginInlineEnd: "-6px", opacity: 0 },
            { width: `${w}px`, marginInlineEnd: "0px", opacity: 1 },
          ],
      { duration: ms.state, easing: ease },
    );
  }, [live]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !leaving) return;
    const w = el.offsetWidth;
    const a = el.animate(
      reducedMotion()
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { width: `${w}px`, marginInlineEnd: "0px", opacity: 1 },
            { width: "0px", marginInlineEnd: "-6px", opacity: 0 },
          ],
      { duration: ms.state, easing: ease, fill: "forwards" },
    );
    a.finished.then(
      () => onGone(role.key),
      () => {},
    );
    return () => a.cancel();
  }, [leaving, onGone, role.key]);

  const chip = (
    <span ref={ref} className="nr-chip" data-state={role.state} aria-hidden={leaving || undefined}>
      <Chip status={role.state === "covering" ? "run" : undefined} dot={role.state === "covering"}>
        {role.label}
      </Chip>
    </span>
  );
  if (!role.note || leaving) return chip;
  return (
    <Tooltip content={role.note}>
      <span className="nr-chip-tip" tabIndex={0}>
        {chip}
      </span>
    </Tooltip>
  );
}

function RoleChips({ roles }: { roles: readonly RoleChipView[] }): ReactNode {
  const live = useRef(false);
  const [shown, gone] = usePresence(roles, roleKey);
  useLayoutEffect(() => {
    live.current = true;
  }, []);
  const held = roles.filter((r) => r.state !== "covering");
  return (
    <div className="nr-roles">
      <div className="nr-chips" aria-label="Roles">
        {shown.map(({ item, leaving }) => (
          <RoleChip key={item.key} role={item} leaving={leaving} live={live} onGone={gone} />
        ))}
      </div>
      <p className="nr-roles-text" aria-hidden="true">
        {held.map((r, i) => (
          <span key={r.key} data-state={r.state}>
            {r.label}
            {i < held.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
    </div>
  );
}

function NodeRow({ node }: { node: NodeRowView }): ReactNode {
  const main = useRef<HTMLDivElement>(null);
  useMorph(main, node.notice?.text ?? "");
  return (
    <TrayRow className="nr-row" data-flip-key={node.id} data-standing={node.standing}>
      <div ref={main} className="nr-main">
        <div className="nr-head">
          <span className="nr-lamp">
            <StatusMark status={lamp[node.standing]} shape="dot" label={node.word} />
          </span>
          <b className="nr-name">{node.name}</b>
          <span className="nr-state">
            <MorphText className="nr-word">{node.word}</MorphText>
            <span className="nr-sep" aria-hidden="true">
              ·
            </span>
            <Narration className="nr-line" text={node.line} />
          </span>
        </div>
        <Narration className="nr-activity" text={node.activity} />
        {node.notice ? (
          <p className="nr-notice" data-morph-content>
            <StatusMark status={node.notice.level === "error" ? "bad" : "warn"} size={14} />
            <span>{node.notice.text}</span>
          </p>
        ) : null}
      </div>
      <RoleChips roles={node.roles} />
    </TrayRow>
  );
}

export interface NodeRosterProps {
  nodes: readonly NodeRowView[];
  title?: string;
  className?: string;
}

export function NodeRoster({ nodes, title = "Nodes", className }: NodeRosterProps): ReactNode {
  const list = useRef<HTMLDivElement>(null);
  useFlipList(list);
  return (
    <Tray title={title} count={nodes.length} className={className ? `nr ${className}` : "nr"}>
      <div ref={list} className="nr-list">
        {nodes.map((n) => (
          <NodeRow key={n.id} node={n} />
        ))}
      </div>
    </Tray>
  );
}

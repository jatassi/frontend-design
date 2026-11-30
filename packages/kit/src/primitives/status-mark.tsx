import type { ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { Spinner } from "./spinner";

export type Status = "ok" | "bad" | "run" | "warn" | "info" | "wait";

const glyph: Partial<Record<Status, IconName>> = { ok: "check", bad: "close", warn: "exclamation", info: "info-letter" };

export interface StatusMarkProps {
  status: Status;
  shape?: "mark" | "dot" | undefined;
  size?: number | undefined;
  label?: string | undefined;
}

export function StatusMark({ status, shape = "mark", size = 18, label }: StatusMarkProps): ReactNode {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  if (shape === "dot") return <span className="k-dot" data-status={status} {...a11y} />;
  const name = glyph[status];
  return (
    <span className="k-mark" data-status={status} style={{ width: size, height: size }} {...a11y}>
      {name ? <Icon name={name} size={Math.round(size * 0.62)} /> : status === "run" ? <Spinner /> : null}
    </span>
  );
}

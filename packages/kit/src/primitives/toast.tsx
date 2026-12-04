import {
  createToaster,
  Toast as Base,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast";
import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { useEnv } from "../stage/react";
import { Spinner } from "./spinner";
import { StatusMark } from "./status-mark";

export type ToastStatus = "ok" | "bad" | "run" | "info";

export interface ToastSpec {
  title: string;
  description?: string | undefined;
  status?: ToastStatus | undefined;
  icon?: IconName | undefined;
  action?: { label: string; onAction: () => unknown } | undefined;
  duration?: number | undefined;
  id?: string | undefined;
}

const types = { ok: "success", bad: "error", run: "loading", info: "info" } as const;

const toaster = createToaster<string>();

function show({ title, description, status, icon, action, duration, id }: ToastSpec): string {
  return toaster({
    ...(id === undefined ? {} : { id }),
    ...(description === undefined ? {} : { description }),
    ...(action === undefined ? {} : { action }),
    title,
    type: status ? types[status] : "default",
    data: { icon },
    duration: duration ?? (status === "run" ? Infinity : 6000),
  });
}

export const toast = Object.assign(show, {
  dismiss(id: string): void {
    toaster.dismiss(id);
  },
});

function Lead({ type, icon }: { type: string | undefined; icon: IconName | undefined }): ReactNode {
  if (type === "success") return <StatusMark status="ok" />;
  if (type === "error") return <StatusMark status="bad" />;
  if (type === "loading") return <Spinner className="k-toast-spin" />;
  return <Icon name={icon ?? (type === "info" ? "info" : "check")} size={16} />;
}

function KitToast({ type, icon, dismissLabel }: { type: string | undefined; icon: IconName | undefined; dismissLabel: string }): ReactNode {
  return (
    <Base
      data-role="toast"
      render={(props, state) => (
        <li
          {...props}
          className="k-toast"
          data-deep={state.index >= 3 ? "" : undefined}
          inert={state.leaving || (!state.expanded && state.index > 0) || undefined}
        />
      )}
    >
      <span className="k-toast-lead" data-tile={type === "success" || type === "error" ? undefined : ""}>
        <Lead type={type} icon={icon} />
      </span>
      <div className="k-toast-text">
        <ToastTitle className="k-toast-title" />
        <ToastDescription className="k-toast-desc" />
      </div>
      <ToastAction className="k-btn" data-variant="secondary" data-size="sm" />
      <ToastClose className="k-icon-btn" data-size="sm" aria-label={dismissLabel}>
        <Icon name="close" size={12} />
      </ToastClose>
    </Base>
  );
}

export interface ToastsProps {
  label: string;
  dismissLabel: string;
  /** Keeps this many pixels at the bottom of the window clear of the desktop stack, such as for a bar floating there. */
  clear?: number | undefined;
}

// On a phone the stack takes the top edge, clear of the tab bar and of the
// actions along the bottom of a sheet.
export function Toasts({ label, dismissLabel, clear = 0 }: ToastsProps): ReactNode {
  const side = useEnv().device === "phone" ? "top" : "bottom";
  const style = { "--toasts-clear": `${side === "bottom" ? clear : 0}px` } as CSSProperties;
  return (
    <ToastRegion toaster={toaster} side={side} align="end" maxVisible={4} className="k-toasts" style={style} aria-label={label}>
      {(t) => <KitToast type={t.type} icon={(t.data as { icon?: IconName | undefined }).icon} dismissLabel={dismissLabel} />}
    </ToastRegion>
  );
}

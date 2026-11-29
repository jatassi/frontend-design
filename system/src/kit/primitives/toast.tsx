import {
  createToaster,
  Toast as Base,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast";
import type { ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { Spinner } from "./button";
import { StatusMark } from "./status-mark";
import { useRole } from "./surface";
import "./button.css";
import "./toast.css";

export type ToastStatus = "ok" | "bad" | "run" | "info";

export interface ToastSpec {
  title: string;
  description?: string;
  status?: ToastStatus;
  icon?: IconName;
  action?: { label: string; onAction: () => unknown };
  duration?: number;
  id?: string;
}

interface ToastLook {
  icon?: IconName;
}

const types = { ok: "success", bad: "error", run: "loading", info: "info" } as const;

export const toaster = createToaster<string>();

export function toast({ title, description, status, icon, action, duration, id }: ToastSpec): string {
  const look: ToastLook = { icon };
  return toaster({
    id,
    title,
    description,
    type: status ? types[status] : "default",
    data: look,
    action,
    duration: duration ?? (status === "run" ? Infinity : 6000),
  });
}

function Lead({ type, icon }: { type: string | undefined; icon: IconName | undefined }): ReactNode {
  if (type === "success") return <StatusMark status="ok" />;
  if (type === "error") return <StatusMark status="bad" />;
  if (type === "loading") return <Spinner className="k-toast-spin" />;
  return <Icon name={icon ?? (type === "info" ? "info" : "check")} size={16} />;
}

function KitToast({ type, icon }: { type: string | undefined; icon: IconName | undefined }): ReactNode {
  const [ref, attrs] = useRole<HTMLLIElement>({ role: "toast" });
  return (
    <Base
      ref={ref}
      {...attrs}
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
      <ToastClose className="k-icon-btn" data-size="sm" aria-label="Dismiss">
        <Icon name="close" size={12} />
      </ToastClose>
    </Base>
  );
}

const lookOf = (data: unknown): ToastLook => (typeof data === "object" && data !== null ? (data as ToastLook) : {});

export function Toasts(): ReactNode {
  return (
    <ToastRegion toaster={toaster} side="bottom" align="end" maxVisible={4} className="k-toasts" aria-label="Notifications">
      {(t) => <KitToast type={t.type} icon={lookOf(t.data).icon} />}
    </ToastRegion>
  );
}

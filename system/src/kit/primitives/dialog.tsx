import {
  DialogBackdrop,
  DialogContent as BaseContent,
  DialogDescription as BaseDescription,
  DialogTitle as BaseTitle,
} from "@ui-sdk/react/dialog";
import type { ComponentProps, ReactNode } from "react";
import { useRole } from "./surface";
import "./overlay.css";

export { createDialogController, Dialog, DialogClose, DialogTrigger } from "@ui-sdk/react/dialog";

type Cls = { className?: string };
const cx = (base: string, extra?: string): string => (extra ? `${base} ${extra}` : base);

export interface DialogContentProps extends Omit<ComponentProps<typeof BaseContent>, "className"> {
  size?: "md" | "wide";
  className?: string;
}

export function DialogContent({ size = "md", className, ...rest }: DialogContentProps): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "dialog" });
  return (
    <>
      <DialogBackdrop className="k-backdrop" />
      <BaseContent ref={ref} className={cx("k-dialog", className)} data-size={size} {...attrs} {...rest} />
    </>
  );
}

export function DialogTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode {
  return <BaseTitle className={cx("k-dialog-title", className)} {...rest} />;
}

export function DialogDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode {
  return <BaseDescription className={cx("k-dialog-text", className)} {...rest} />;
}

export function DialogBody({ children }: { children: ReactNode }): ReactNode {
  return <div className="k-dialog-body">{children}</div>;
}

export function DialogActions({ children }: { children: ReactNode }): ReactNode {
  return <div className="k-dialog-actions">{children}</div>;
}

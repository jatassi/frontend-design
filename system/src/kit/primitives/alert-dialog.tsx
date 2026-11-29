import {
  AlertDialogBackdrop,
  AlertDialogContent as BaseContent,
  AlertDialogDescription as BaseDescription,
  AlertDialogTitle as BaseTitle,
} from "@ui-sdk/react/alert-dialog";
import type { ComponentProps, ReactNode } from "react";
import { useRole } from "./surface";
import "./overlay.css";

export { AlertDialog, AlertDialogClose, AlertDialogTrigger, createAlertDialogController } from "@ui-sdk/react/alert-dialog";

type Cls = { className?: string };
const cx = (base: string, extra?: string): string => (extra ? `${base} ${extra}` : base);

export function AlertDialogContent({ className, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "dialog" });
  return (
    <>
      <AlertDialogBackdrop className="k-backdrop" />
      <BaseContent ref={ref} className={cx("k-dialog", className)} {...attrs} {...rest} />
    </>
  );
}

export function AlertDialogTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode {
  return <BaseTitle className={cx("k-dialog-title", className)} {...rest} />;
}

export function AlertDialogDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode {
  return <BaseDescription className={cx("k-dialog-text", className)} {...rest} />;
}

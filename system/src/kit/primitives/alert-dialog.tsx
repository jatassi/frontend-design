import {
  AlertDialogBackdrop,
  AlertDialogContent as BaseContent,
  AlertDialogDescription as BaseDescription,
  AlertDialogTitle as BaseTitle,
} from "@ui-sdk/react/alert-dialog";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import "./overlay.css";

export { AlertDialog, AlertDialogClose, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog";

type Cls = { className?: string };

export function AlertDialogContent({ className, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode {
  return (
    <>
      <AlertDialogBackdrop className="k-backdrop" />
      <BaseContent className={cx("k-dialog", className)} data-role="dialog" {...rest} />
    </>
  );
}

export function AlertDialogTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode {
  return <BaseTitle className={cx("k-dialog-title", className)} {...rest} />;
}

export function AlertDialogDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode {
  return <BaseDescription className={cx("k-dialog-text", className)} {...rest} />;
}

import {
  Dialog as Base,
  DialogBackdrop,
  DialogContent as BaseContent,
  DialogDescription as BaseDescription,
  DialogTitle as BaseTitle,
} from "@ui-sdk/react/dialog";
import type { ComponentProps, ReactNode } from "react";
import { pageBody } from "./body";
import { cx } from "./cx";

export { DialogClose, DialogTrigger } from "@ui-sdk/react/dialog";

export function Dialog({ container = pageBody(), ...rest }: ComponentProps<typeof Base>): ReactNode {
  return <Base container={container} {...rest} />;
}

type Cls = { className?: string | undefined };

export interface DialogContentProps extends Omit<ComponentProps<typeof BaseContent>, "className"> {
  size?: "md" | "wide" | undefined;
  className?: string | undefined;
}

export function DialogContent({ size = "md", className, ...rest }: DialogContentProps): ReactNode {
  return (
    <>
      <DialogBackdrop className="k-backdrop" />
      <BaseContent className={cx("k-dialog", className)} data-size={size} data-role="dialog" {...rest} />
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

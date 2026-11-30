import { DialogContent as BaseContent, DialogDescription as BaseDescription, DialogTitle as BaseTitle } from "@ui-sdk/react/dialog";
import type { ComponentProps, ReactNode } from "react";
export { Dialog, DialogClose, DialogTrigger } from "@ui-sdk/react/dialog";
type Cls = {
    className?: string | undefined;
};
export interface DialogContentProps extends Omit<ComponentProps<typeof BaseContent>, "className"> {
    size?: "md" | "wide" | undefined;
    className?: string | undefined;
}
export declare function DialogContent({ size, className, ...rest }: DialogContentProps): ReactNode;
export declare function DialogTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode;
export declare function DialogDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode;
export declare function DialogBody({ children }: {
    children: ReactNode;
}): ReactNode;
export declare function DialogActions({ children }: {
    children: ReactNode;
}): ReactNode;

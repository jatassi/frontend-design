import { AlertDialogContent as BaseContent, AlertDialogDescription as BaseDescription, AlertDialogTitle as BaseTitle } from "@ui-sdk/react/alert-dialog";
import type { ComponentProps, ReactNode } from "react";
export { AlertDialog, AlertDialogClose, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog";
type Cls = {
    className?: string | undefined;
};
export declare function AlertDialogContent({ className, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode;
export declare function AlertDialogTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode;
export declare function AlertDialogDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode;

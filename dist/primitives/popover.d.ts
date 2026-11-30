import { PopoverContent as BaseContent, PopoverDescription as BaseDescription, PopoverTitle as BaseTitle } from "@ui-sdk/react/popover";
import type { ComponentProps, ReactNode } from "react";
export { Popover, PopoverClose, PopoverTrigger } from "@ui-sdk/react/popover";
type Cls = {
    className?: string | undefined;
};
export declare function PopoverContent({ className, sideOffset, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode;
export declare function PopoverTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode;
export declare function PopoverDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode;

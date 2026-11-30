import { Popover as Base, PopoverContent as BaseContent, PopoverDescription as BaseDescription, PopoverTitle as BaseTitle } from "@ui-sdk/react/popover";
import type { ComponentProps, ReactNode } from "react";
import "./room";
export { PopoverClose, PopoverTrigger } from "@ui-sdk/react/popover";
export declare function Popover({ container, ...rest }: ComponentProps<typeof Base>): ReactNode;
type Cls = {
    className?: string | undefined;
};
export declare function PopoverContent({ className, sideOffset, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode;
export declare function PopoverTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode;
export declare function PopoverDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode;

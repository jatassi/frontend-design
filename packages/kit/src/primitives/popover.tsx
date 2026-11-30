import { Popover as Base, PopoverContent as BaseContent, PopoverDescription as BaseDescription, PopoverTitle as BaseTitle } from "@ui-sdk/react/popover";
import type { ComponentProps, ReactNode } from "react";
import { pageBody } from "./body";
import { cx } from "./cx";
import "./room";

export { PopoverClose, PopoverTrigger } from "@ui-sdk/react/popover";

export function Popover({ container = pageBody(), ...rest }: ComponentProps<typeof Base>): ReactNode {
  return <Base container={container} {...rest} />;
}

type Cls = { className?: string | undefined };

export function PopoverContent({ className, sideOffset = 6, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode {
  return <BaseContent className={cx("k-float k-pop", className)} sideOffset={sideOffset} data-role="float" data-rx="card" {...rest} />;
}

export function PopoverTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode {
  return <BaseTitle className={cx("k-pop-title", className)} {...rest} />;
}

export function PopoverDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode {
  return <BaseDescription className={cx("k-pop-text", className)} {...rest} />;
}

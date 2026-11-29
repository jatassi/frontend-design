import { PopoverContent as BaseContent, PopoverDescription as BaseDescription, PopoverTitle as BaseTitle } from "@ui-sdk/react/popover";
import type { ComponentProps, ReactNode } from "react";
import { useRole } from "./surface";
import "./popup.css";
import "./overlay.css";

export { createPopoverController, Popover, PopoverClose, PopoverTrigger } from "@ui-sdk/react/popover";

type Cls = { className?: string };
const cx = (base: string, extra?: string): string => (extra ? `${base} ${extra}` : base);

export function PopoverContent({ className, sideOffset = 6, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "float" });
  return <BaseContent ref={ref} className={cx("k-float k-pop", className)} sideOffset={sideOffset} {...attrs} {...rest} />;
}

export function PopoverTitle({ className, ...rest }: Omit<ComponentProps<typeof BaseTitle>, "className"> & Cls): ReactNode {
  return <BaseTitle className={cx("k-pop-title", className)} {...rest} />;
}

export function PopoverDescription({ className, ...rest }: Omit<ComponentProps<typeof BaseDescription>, "className"> & Cls): ReactNode {
  return <BaseDescription className={cx("k-pop-text", className)} {...rest} />;
}

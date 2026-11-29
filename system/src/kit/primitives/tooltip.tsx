import { Tooltip as Base, TooltipContent, TooltipTrigger, type TooltipController } from "@ui-sdk/react/tooltip";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { useRole } from "./surface";
import "./tooltip.css";

export { createTooltipController, TooltipTrigger, type TooltipController } from "@ui-sdk/react/tooltip";

export const tooltipDelay = 450;

type Side = ComponentProps<typeof TooltipContent>["side"];

export interface TooltipProps {
  content: ReactNode;
  side?: Side;
  disabled?: boolean;
  children: ReactElement;
}

export function Tooltip({ content, side = "top", disabled, children }: TooltipProps): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "tooltip" });
  return (
    <Base delay={tooltipDelay} disabled={disabled}>
      <TooltipTrigger render={children} />
      <TooltipContent ref={ref} className="k-tip" side={side} sideOffset={6} {...attrs}>
        {content}
      </TooltipContent>
    </Base>
  );
}

export interface SharedTooltipProps<P> {
  controller: TooltipController<P>;
  side?: Side;
  children: (payload: P) => ReactNode;
}

export function SharedTooltip<P>({ controller, side = "top", children }: SharedTooltipProps<P>): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "tooltip" });
  return (
    <Base controller={controller} delay={tooltipDelay}>
      <TooltipContent<P> ref={ref} className="k-tip" side={side} sideOffset={6} {...attrs}>
        {(state) => (state.payload === undefined ? null : children(state.payload))}
      </TooltipContent>
    </Base>
  );
}

import { Tooltip as Base, TooltipContent, TooltipTrigger, type TooltipController } from "@ui-sdk/react/tooltip";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import "./tooltip.css";

export { createTooltipController, TooltipTrigger, type TooltipController } from "@ui-sdk/react/tooltip";

const delay = 450;

type Side = ComponentProps<typeof TooltipContent>["side"];

export interface TooltipProps {
  content: ReactNode;
  side?: Side;
  disabled?: boolean;
  children: ReactElement;
}

export function Tooltip({ content, side = "top", disabled, children }: TooltipProps): ReactNode {
  return (
    <Base delay={delay} disabled={disabled}>
      <TooltipTrigger render={children} />
      <TooltipContent className="k-tip" side={side} sideOffset={6} data-role="tooltip">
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
  return (
    <Base controller={controller} delay={delay}>
      <TooltipContent<P> className="k-tip" side={side} sideOffset={6} data-role="tooltip">
        {(state) => (state.payload === undefined ? null : children(state.payload))}
      </TooltipContent>
    </Base>
  );
}

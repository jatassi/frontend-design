import { ScrollArea as Base, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "@ui-sdk/react/scroll-area";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";

export interface ScrollAreaProps {
  maxHeight?: number | string | undefined;
  className?: string | undefined;
  "aria-label"?: string | undefined;
  children: ReactNode;
}

export function ScrollArea({ maxHeight, className, "aria-label": label, children }: ScrollAreaProps): ReactNode {
  const style = maxHeight !== undefined ? ({ "--k-scroll-max": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight } as CSSProperties) : undefined;
  return (
    <Base className={cx("k-scroll", className)} style={style}>
      <ScrollAreaViewport className="k-scroll-view" aria-label={label}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar className="k-scroll-bar" orientation="vertical">
        <ScrollAreaThumb className="k-scroll-thumb" />
      </ScrollAreaScrollbar>
    </Base>
  );
}

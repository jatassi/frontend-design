import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";

export interface SpinnerProps {
  size?: number | undefined;
  className?: string | undefined;
}

export function Spinner({ size = 12, className }: SpinnerProps): ReactNode {
  return (
    <span
      className={cx("k-spinner", className)}
      style={size === 12 ? undefined : ({ "--s": `${size}px` } as CSSProperties)}
      aria-hidden="true"
    >
      <span className="k-sp-head" />
    </span>
  );
}

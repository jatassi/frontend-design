import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";
import "./spinner.css";

export const spinnerVariants = ["orbit", "comet", "ticks", "step", "wave", "ring"] as const;
export type SpinnerVariant = (typeof spinnerVariants)[number];

export interface SpinnerProps {
  variant?: SpinnerVariant;
  size?: number;
  className?: string;
}

const ticks = Array.from({ length: 8 }, (_, i) => i);

function Parts({ variant }: { variant: SpinnerVariant }): ReactNode {
  switch (variant) {
    case "orbit":
      return (
        <svg viewBox="0 0 16 16">
          <circle className="k-sp-track" cx="8" cy="8" r="6.75" />
          <circle className="k-sp-dash" cx="8" cy="8" r="6.75" pathLength="100" />
        </svg>
      );
    case "comet":
      return <span className="k-sp-head" />;
    case "ticks":
      return (
        <svg viewBox="0 0 16 16">
          {ticks.map((i) => (
            <line key={i} x1="8" y1="1.6" x2="8" y2="4.4" transform={`rotate(${i * 45} 8 8)`} opacity={i === 0 ? 1 : 0.2 + (i - 1) * 0.11} />
          ))}
        </svg>
      );
    case "step":
      return <span className="k-sp-shape" />;
    case "wave":
      return (
        <>
          <i />
          <i />
          <i />
        </>
      );
    case "ring":
      return null;
  }
}

export function Spinner({ variant = "orbit", size = 12, className }: SpinnerProps): ReactNode {
  return (
    <span
      className={cx("k-spinner", className)}
      data-variant={variant}
      style={size === 12 ? undefined : ({ "--s": `${size}px` } as CSSProperties)}
      aria-hidden="true"
    >
      <Parts variant={variant} />
    </span>
  );
}

import { Checkbox as Base, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export interface CheckboxProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
  children?: ReactNode;
  className?: string | undefined;
  /** `lg` draws a 24px box, a whole pointer target for a box with no label beside it, such as one laid over a card. */
  size?: "md" | "lg" | undefined;
}

const tick = "M3.5 8.5l3 3 6-7";
const dash = "M4 8h8";

export function Checkbox({ children, className, size = "md", ...rest }: CheckboxProps): ReactNode {
  const box = (
    <Base className="k-check" data-size={size} {...rest}>
      <CheckboxIndicator className="k-check-mark" keepMounted>
        {(state) => (
          <svg width={size === "lg" ? 14 : 10} height={size === "lg" ? 14 : 10} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={state.indeterminate ? dash : tick} />
          </svg>
        )}
      </CheckboxIndicator>
    </Base>
  );
  if (children === undefined) return box;
  return (
    <label className={cx("k-choice", className)}>
      {box}
      <span className="k-choice-text">{children}</span>
    </label>
  );
}

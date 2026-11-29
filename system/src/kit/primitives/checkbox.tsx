import { Checkbox as Base, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import "./choice.css";

export interface CheckboxProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
  children?: ReactNode;
  className?: string;
}

const tick = "M3.5 8.5l3 3 6-7";
const dash = "M4 8h8";

export function Checkbox({ children, className, ...rest }: CheckboxProps): ReactNode {
  const box = (
    <Base className="k-check" {...rest}>
      <CheckboxIndicator className="k-check-mark" keepMounted>
        {(state) => (
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

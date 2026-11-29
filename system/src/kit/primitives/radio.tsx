import { Radio as Base, RadioGroup as BaseGroup, RadioIndicator } from "@ui-sdk/react/radio";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import "./choice.css";

export function RadioGroup({ className, ...rest }: Omit<ComponentProps<typeof BaseGroup>, "className"> & { className?: string }): ReactNode {
  return <BaseGroup className={cx("k-radio-group", className)} {...rest} />;
}

export interface RadioProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
  children?: ReactNode;
}

export function Radio({ children, ...rest }: RadioProps): ReactNode {
  return (
    <label className="k-choice">
      <Base className="k-radio" {...rest}>
        <RadioIndicator className="k-radio-dot" keepMounted />
      </Base>
      {children !== undefined ? <span className="k-choice-text">{children}</span> : null}
    </label>
  );
}

import { Switch as Base, SwitchThumb } from "@ui-sdk/react/switch";
import type { ComponentProps, ReactNode } from "react";
import "./choice.css";

export interface SwitchProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
  children?: ReactNode;
}

export function Switch({ children, ...rest }: SwitchProps): ReactNode {
  const control = (
    <Base className="k-switch" {...rest}>
      <SwitchThumb className="k-switch-thumb" />
    </Base>
  );
  if (children === undefined) return control;
  return (
    <label className="k-choice k-choice-end">
      <span className="k-choice-text">{children}</span>
      {control}
    </label>
  );
}

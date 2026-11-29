import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import type { ComponentProps, ReactNode } from "react";
import { useRole } from "./surface";
import "./segmented.css";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

type BaseProps = ComponentProps<typeof SegmentedControl>;

export interface SegmentedProps<T extends string> extends Omit<BaseProps, "children" | "className" | "value" | "defaultValue" | "onValueChange"> {
  options: readonly SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  size?: "md" | "sm";
  motion?: "static" | "scrolls";
}

export function Segmented<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  motion = "scrolls",
  ...rest
}: SegmentedProps<T>): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "capsule", motion });
  const pick = (next: string | null): void => {
    const hit = options.find((o) => o.value === next);
    if (hit) onValueChange?.(hit.value);
  };
  return (
    <SegmentedControl
      ref={ref}
      className="k-seg"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onValueChange={pick}
      {...attrs}
      {...rest}
    >
      <SegmentedControlIndicator className="k-seg-pill" />
      {options.map((o) => (
        <SegmentedControlItem key={o.value} value={o.value} disabled={o.disabled} className="k-seg-item">
          {o.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

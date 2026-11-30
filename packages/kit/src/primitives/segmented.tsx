import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import type { ComponentProps, ReactNode } from "react";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean | undefined;
}

type BaseProps = ComponentProps<typeof SegmentedControl>;

export interface SegmentedProps<T extends string> extends Omit<BaseProps, "children" | "className" | "value" | "defaultValue" | "onValueChange"> {
  options: readonly SegmentedOption<T>[];
  value?: T | undefined;
  defaultValue?: T | undefined;
  onValueChange?: ((value: T) => void) | undefined;
  size?: "md" | "sm" | undefined;
}

export function Segmented<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  ...rest
}: SegmentedProps<T>): ReactNode {
  const pick = (next: string | null): void => {
    const hit = options.find((o) => o.value === next);
    if (hit) onValueChange?.(hit.value);
  };
  return (
    <SegmentedControl
      className="k-seg"
      data-size={size}
      {...(value === undefined ? {} : { value })}
      {...(defaultValue === undefined ? {} : { defaultValue })}
      onValueChange={pick}
      {...rest}
    >
      <SegmentedControlIndicator className="k-seg-pill" />
      {options.map((o) => (
        <SegmentedControlItem key={o.value} value={o.value} disabled={o.disabled ?? false} className="k-seg-item">
          {o.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

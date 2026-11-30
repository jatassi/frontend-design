import { SegmentedControl } from "@ui-sdk/react/segmented-control";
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
export declare function Segmented<T extends string>({ options, value, defaultValue, onValueChange, size, ...rest }: SegmentedProps<T>): ReactNode;
export {};

import { Select as Base } from "@ui-sdk/react/select";
import type { ComponentProps, ReactNode } from "react";
export interface SelectOption<T extends string> {
    value: T;
    label: string;
    disabled?: boolean;
}
type BaseProps = ComponentProps<typeof Base>;
export interface SelectProps<T extends string> extends Omit<BaseProps, "children" | "value" | "defaultValue" | "onValueChange" | "multiple"> {
    options: readonly SelectOption<T>[];
    value?: T | null;
    defaultValue?: T | null;
    onValueChange?: (value: T) => void;
    placeholder?: string;
    label?: string;
}
export declare function Select<T extends string>({ options, value, defaultValue, onValueChange, placeholder, label, ...rest }: SelectProps<T>): ReactNode;
export {};

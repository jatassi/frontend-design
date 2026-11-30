import { Select as Base } from "@ui-sdk/react/select";
import type { ComponentProps, ReactNode } from "react";
export interface SelectOption<T extends string> {
    value: T;
    label: string;
    disabled?: boolean | undefined;
}
type BaseProps = ComponentProps<typeof Base>;
export interface SelectProps<T extends string> extends Omit<BaseProps, "children" | "value" | "defaultValue" | "onValueChange" | "multiple"> {
    options: readonly SelectOption<T>[];
    value?: T | null | undefined;
    defaultValue?: T | null | undefined;
    onValueChange?: ((value: T) => void) | undefined;
    placeholder?: string | undefined;
    label?: string | undefined;
}
export declare function Select<T extends string>({ options, value, defaultValue, onValueChange, placeholder, label, ...rest }: SelectProps<T>): ReactNode;
export {};

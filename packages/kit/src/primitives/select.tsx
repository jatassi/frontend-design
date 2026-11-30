import {
  Select as Base,
  SelectContent,
  SelectItem,
  SelectItemIcon,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectTrigger,
  SelectValue,
  SelectValueIcon,
} from "@ui-sdk/react/select";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../icons";
import { pageBody } from "./body";
import "./room";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean | undefined;
  leading?: ReactNode;
}

type BaseProps = ComponentProps<typeof Base>;

export interface SelectProps<T extends string> extends Omit<BaseProps, "children" | "value" | "defaultValue" | "onValueChange" | "multiple"> {
  options: readonly SelectOption<T>[];
  value?: T | null | undefined;
  defaultValue?: T | null | undefined;
  onValueChange?: ((value: T) => void) | undefined;
  placeholder?: string | undefined;
  label?: string | undefined;
  container?: Element | DocumentFragment | null | undefined;
}

export function Select<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  label,
  container = pageBody(),
  ...rest
}: SelectProps<T>): ReactNode {
  const pick = (next: unknown): void => {
    const hit = options.find((o) => o.value === next);
    if (hit) onValueChange?.(hit.value);
  };
  const items = options.map((o) => ({ value: o.value, label: o.label, disabled: o.disabled ?? false }));
  return (
    <Base items={items} {...(value === undefined ? {} : { value })} {...(defaultValue === undefined ? {} : { defaultValue })} onValueChange={pick} presentation="auto" container={container} {...rest}>
      <SelectTrigger className="k-select" aria-label={label}>
        {options.some((o) => o.leading !== undefined) ? <SelectValueIcon className="k-select-lead" /> : null}
        <SelectValue className="k-select-value" {...(placeholder === undefined ? {} : { placeholder })} />
        <Icon name="chevron-updown" size={14} className="k-select-chevron" />
      </SelectTrigger>
      <SelectContent className="k-float k-list k-select-list" sideOffset={6} data-role="float">
        <SelectList>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} label={o.label} disabled={o.disabled ?? false} className="k-item">
              {o.leading !== undefined ? <SelectItemIcon className="k-item-icon">{o.leading}</SelectItemIcon> : null}
              <SelectItemText className="k-item-label" />
              <SelectItemIndicator className="k-item-check">
                <Icon name="check" size={14} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectList>
      </SelectContent>
    </Base>
  );
}

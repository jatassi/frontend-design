import {
  Select as Base,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../icons";
import { useRole } from "./surface";
import "./popup.css";
import "./select.css";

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

export function Select<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Choose",
  label,
  ...rest
}: SelectProps<T>): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "float" });
  const pick = (next: unknown): void => {
    const hit = options.find((o) => o.value === next);
    if (hit) onValueChange?.(hit.value);
  };
  return (
    <Base value={value} defaultValue={defaultValue} onValueChange={pick} presentation="auto" {...rest}>
      <SelectTrigger className="k-select" aria-label={label}>
        <SelectValue className="k-select-value" placeholder={placeholder} />
        <Icon name="chevron-updown" size={14} className="k-select-chevron" />
      </SelectTrigger>
      <SelectContent ref={ref} className="k-float k-list k-select-list" sideOffset={6} {...attrs}>
        <SelectList>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} disabled={o.disabled} className="k-item">
              <SelectItemText className="k-item-label">{o.label}</SelectItemText>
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

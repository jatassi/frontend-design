import {
  type ListData,
  Select as Base,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemIcon,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectTrigger,
  SelectValue,
  SelectValueIcon,
} from "@ui-sdk/react/select";
import { type ComponentProps, type ReactNode, useId } from "react";
import { Icon } from "../icons";
import { pageBody } from "./body";
import "./room";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean | undefined;
  leading?: ReactNode;
  description?: string | undefined;
  group?: string | undefined;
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
  const runs = runsOf(options);
  const items: ListData = runs.flatMap((run): ListData => {
    const listed = run.options.map((o) => ({ value: o.value, label: o.label, disabled: o.disabled ?? false }));
    return run.group === undefined ? listed : [{ type: "group", label: run.group, items: listed }];
  });
  return (
    <Base items={items} {...(value === undefined ? {} : { value })} {...(defaultValue === undefined ? {} : { defaultValue })} onValueChange={pick} presentation="auto" container={container} {...rest}>
      <SelectTrigger className="k-select" aria-label={label}>
        {options.some((o) => o.leading !== undefined) ? <SelectValueIcon className="k-select-lead" /> : null}
        <SelectValue className="k-select-value" {...(placeholder === undefined ? {} : { placeholder })} />
        <Icon name="chevron-updown" size={14} className="k-select-chevron" />
      </SelectTrigger>
      <SelectContent className="k-float k-list k-select-list" sideOffset={6} data-role="float">
        <SelectList>
          {runs.map((run) =>
            run.group === undefined ? (
              run.options.map((o) => <Item key={o.value} option={o} />)
            ) : (
              <SelectGroup key={run.group}>
                <SelectGroupLabel className="k-group-label">{run.group}</SelectGroupLabel>
                {run.options.map((o) => (
                  <Item key={o.value} option={o} />
                ))}
              </SelectGroup>
            ),
          )}
        </SelectList>
      </SelectContent>
    </Base>
  );
}

interface Run<T extends string> {
  group: string | undefined;
  options: SelectOption<T>[];
}

function runsOf<T extends string>(options: readonly SelectOption<T>[]): Run<T>[] {
  const runs: Run<T>[] = [];
  for (const o of options) {
    const last = runs.at(-1);
    if (last !== undefined && last.group === o.group) last.options.push(o);
    else runs.push({ group: o.group, options: [o] });
  }
  return runs;
}

function Item<T extends string>({ option: o }: { option: SelectOption<T> }): ReactNode {
  const id = useId();
  const described = o.description !== undefined;
  return (
    <SelectItem
      value={o.value}
      label={o.label}
      disabled={o.disabled ?? false}
      className="k-item"
      {...(described ? { "aria-labelledby": `${id}-label`, "aria-describedby": `${id}-desc` } : {})}
    >
      {o.leading !== undefined ? <SelectItemIcon className="k-item-icon">{o.leading}</SelectItemIcon> : null}
      {described ? (
        <span className="k-item-text">
          <SelectItemText id={`${id}-label`} className="k-item-label" />
          <span id={`${id}-desc`} className="k-item-desc">
            {o.description}
          </span>
        </span>
      ) : (
        <SelectItemText className="k-item-label" />
      )}
      <SelectItemIndicator className="k-item-check">
        <Icon name="check" size={14} />
      </SelectItemIndicator>
    </SelectItem>
  );
}

import { Button as Base } from "@ui-sdk/react/button";
import { useCallback, useRef, useState, type ComponentProps, type ReactNode, type Ref } from "react";
import { Icon, type IconName } from "../icons";
import { useMorph } from "../motion/morph";
import "./button.css";

type BaseProps = ComponentProps<typeof Base>;
type Press = NonNullable<BaseProps["onClick"]>;

export type ButtonVariant = "ink" | "secondary" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "md" | "sm";

export interface ButtonProps extends Omit<BaseProps, "children" | "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  lead?: ReactNode;
  pendingLabel?: ReactNode;
  morphKey?: string | number;
  className?: string;
  children?: ReactNode;
}

const cx = (...names: (string | false | undefined)[]): string => names.filter(Boolean).join(" ");

const textKey = (node: ReactNode): string | undefined =>
  typeof node === "string" || typeof node === "number" ? String(node) : undefined;

function usePending(onClick: Press | undefined): [boolean, Press | undefined] {
  const [pending, setPending] = useState(false);
  if (!onClick) return [false, undefined];
  const press: Press = (event, details) => {
    const result = onClick(event, details);
    if (result instanceof Promise) {
      setPending(true);
      const done = (): void => setPending(false);
      result.then(done, done);
    }
    return result;
  };
  return [pending, press];
}

function useMergedRef<T>(own: { current: T | null }, outer: Ref<T> | undefined): (node: T | null) => void {
  return useCallback(
    (node: T | null) => {
      own.current = node;
      if (typeof outer === "function") outer(node);
      else if (outer) outer.current = node;
    },
    [own, outer],
  );
}

export function Spinner({ className }: { className?: string }): ReactNode {
  return <span className={cx("k-spinner", className)} aria-hidden="true" />;
}

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  lead,
  pendingLabel,
  morphKey,
  className,
  children,
  onClick,
  ref: outer,
  ...rest
}: ButtonProps): ReactNode {
  const ref = useRef<HTMLButtonElement>(null);
  const setRef = useMergedRef(ref, outer);
  const [pending, press] = usePending(onClick);
  const showPending = pending && pendingLabel !== undefined;
  const label = showPending ? pendingLabel : children;
  const front = showPending ? <Spinner /> : (lead ?? (icon ? <Icon name={icon} size={14} /> : null));
  useMorph(ref, `${variant}:${showPending ? "pending" : (morphKey ?? textKey(children) ?? "")}`);
  return (
    <Base
      ref={setRef}
      className={cx("k-btn", className)}
      data-variant={variant}
      data-size={size}
      data-press=""
      onClick={press}
      {...rest}
    >
      <span className="k-btn-in" data-morph-content="">
        {front}
        {label !== undefined && label !== null ? <span className="k-btn-label">{label}</span> : null}
      </span>
    </Base>
  );
}

export interface IconButtonProps extends Omit<BaseProps, "children" | "className" | "aria-label"> {
  icon: IconName;
  label: string;
  size?: ButtonSize;
  className?: string;
}

export function IconButton({ icon, label, size = "md", className, ...rest }: IconButtonProps): ReactNode {
  return (
    <Base className={cx("k-icon-btn", className)} data-size={size} data-press="" aria-label={label} {...rest}>
      <Icon name={icon} size={size === "sm" ? 14 : 16} />
    </Base>
  );
}

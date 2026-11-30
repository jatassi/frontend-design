import type { ReactNode } from "react";
import { iconPaths, type IconName } from "./paths";

export interface IconProps {
  name: IconName;
  size?: number | undefined;
  label?: string | undefined;
  className?: string | undefined;
}

export function Icon({ name, size = 16, label, className }: IconProps): ReactNode {
  return (
    <svg
      className={className ? `kit-icon ${className}` : "kit-icon"}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

import { Avatar as Base, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar";
import type { ReactNode } from "react";

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : (words[0]?.[1] ?? "");
  return (first + last).toUpperCase();
}

export interface AvatarProps {
  name: string;
  src?: string | undefined;
  size?: number | undefined;
}

export function Avatar({ name, src, size = 24 }: AvatarProps): ReactNode {
  return (
    <Base className="k-avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}>
      {src ? <AvatarImage className="k-avatar-img" src={src} alt="" /> : null}
      <AvatarFallback className="k-avatar-initials" aria-label={name}>
        {initials(name)}
      </AvatarFallback>
    </Base>
  );
}

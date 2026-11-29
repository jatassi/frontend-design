import type { Oklch } from "./palette/palette";

export type Theme = "dark" | "light";
export type Tint = "off" | "faint" | "soft";
export type Frost = "dense" | "clear" | "clearer";
export type LightKind = "precious" | "alive" | "dangerous";

export const themes = ["dark", "light"] as const satisfies readonly Theme[];
export const tints = ["off", "faint", "soft"] as const satisfies readonly Tint[];
export const frosts = ["dense", "clear", "clearer"] as const satisfies readonly Frost[];

const statusLight: Record<Theme, Record<LightKind, Oklch>> = {
  dark: {
    precious: { l: 0.75, c: 0.14, h: 155 },
    alive: { l: 0.85, c: 0.03, h: 250 },
    dangerous: { l: 0.66, c: 0.17, h: 25 },
  },
  light: {
    precious: { l: 0.66, c: 0.16, h: 155 },
    alive: { l: 0.64, c: 0.12, h: 250 },
    dangerous: { l: 0.6, c: 0.2, h: 25 },
  },
};

export function lightTint(kind: LightKind, theme: Theme): readonly Oklch[] {
  return [statusLight[theme][kind]];
}

import { themes, type Theme } from "@jatassi/kit";
import { screenIds, type ScreenId } from "../screens/meta";

export interface Place {
  theme: Theme;
  screen: ScreenId;
}

const has = <T extends string>(list: readonly T[], token: string): token is T => (list as readonly string[]).includes(token);

export const encodeHash = (p: Place): string => `${p.theme}-${p.screen}`;

export function parseHash(hash: string, base: Place): Place {
  const next = { ...base };
  for (const token of hash.replace(/^#/, "").toLowerCase().split("-")) {
    if (has(themes, token)) next.theme = token;
    else if (has(screenIds, token)) next.screen = token;
  }
  return next;
}

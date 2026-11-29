import { colourReaches, glassReaches, presetOf, themes, variants, type ColourReach, type GlassReach, type Theme } from "../../kit";
import { screenIds, type ScreenId } from "../screens/meta";

export interface Place {
  colour: ColourReach;
  glass: GlassReach;
  theme: Theme;
  screen: ScreenId;
}

const has = <T extends string>(list: readonly T[], token: string): token is T => (list as readonly string[]).includes(token);

export function encodeHash(p: Place): string {
  const preset = presetOf(p.colour, p.glass);
  const look = preset ? preset.id : `c${p.colour}-g${p.glass}`;
  return `${look}-${p.theme}-${p.screen}`;
}

export function parseHash(hash: string, base: Place): Place {
  const next = { ...base };
  for (const token of hash.replace(/^#/, "").toLowerCase().split("-")) {
    const preset = variants.find((v) => v.id === token);
    if (preset) {
      next.colour = preset.colour;
      next.glass = preset.glass;
    } else if (has(themes, token)) next.theme = token;
    else if (has(screenIds, token)) next.screen = token;
    else if (token.startsWith("c") && has(colourReaches, token.slice(1))) next.colour = token.slice(1) as ColourReach;
    else if (token.startsWith("g") && has(glassReaches, token.slice(1))) next.glass = token.slice(1) as GlassReach;
  }
  return next;
}

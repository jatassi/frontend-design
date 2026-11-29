import { presetOf, variants, type ColourReach, type GlassReach, type Theme, type VariantId } from "../../kit";
import type { PaletteGroup, PaletteItem } from "../../kit/features/command";
import { navScreens, screens, type ScreenId } from "../screens/meta";
import { cellWords, type CellState, type Work, type WorkId } from "../world";

export type Cmd =
  | { kind: "screen"; screen: ScreenId }
  | { kind: "work"; work: WorkId }
  | { kind: "variant"; variant: VariantId }
  | { kind: "theme"; theme: Theme }
  | { kind: "replay" };

export interface PaletteInput {
  works: readonly Work[];
  screen: ScreenId;
  colour: ColourReach;
  glass: GlassReach;
  theme: Theme;
}

export interface Palette {
  groups: PaletteGroup[];
  suggestions: PaletteGroup[];
  commands: ReadonlyMap<string, Cmd>;
}

const marks: Partial<Record<CellState, "bad" | "run" | "info" | "ok">> = {
  failed: "bad",
  downloading: "run",
  converting: "run",
  upgradable: "info",
  met: "ok",
};

const activeOrder: readonly CellState[] = ["failed", "downloading", "converting"];

const screenWords: Partial<Record<ScreenId, readonly string[]>> = {
  home: ["jobs", "needs you", "recent"],
  library: ["works", "posters", "movies", "series"],
  nodes: ["devices", "pairing", "routes"],
  kit: ["components", "tokens", "design system"],
};

const themeNames: Record<Theme, string> = { dark: "Dark theme", light: "Light theme" };

export function paletteGroups({ works, screen, colour, glass, theme }: PaletteInput): Palette {
  const commands = new Map<string, Cmd>();
  const add = (id: string, cmd: Cmd, item: Omit<PaletteItem, "id">): PaletteItem => {
    commands.set(id, cmd);
    return { id, ...item };
  };

  const goTo = navScreens.map((s) =>
    add(`screen:${s}`, { kind: "screen", screen: s }, {
      label: screens[s].title,
      lead: { kind: "icon", icon: screens[s].icon },
      keywords: screenWords[s] ?? [],
      current: s === screen,
      keys: [screens[s].key.toUpperCase()],
    }),
  );

  const workItems = works.map((w) => {
    const status = marks[w.state];
    return add(`work:${w.id}`, { kind: "work", work: w.id }, {
      label: w.title,
      detail: `${w.kind === "series" ? "Series" : "Movie"} · ${w.year}`,
      lead: { kind: "poster", art: w.art },
      keywords: [w.kind, String(w.year), cellWords[w.state]],
      state: { word: activeOrder.includes(w.state) ? cellWords[w.state] : w.count, ...(status ? { status } : {}) },
    });
  });

  const preset = presetOf(colour, glass)?.id;
  const appearance = [
    ...variants.map((v) =>
      add(`variant:${v.id}`, { kind: "variant", variant: v.id }, {
        label: v.name,
        detail: "Variant",
        lead: { kind: "icon", icon: "sliders" },
        keywords: ["variant", "preset"],
        current: v.id === preset,
        keys: [v.key],
      }),
    ),
    ...(["dark", "light"] as const).map((t) =>
      add(`theme:${t}`, { kind: "theme", theme: t }, {
        label: themeNames[t],
        lead: { kind: "icon", icon: t === "dark" ? "moon" : "sun" },
        keywords: ["theme", "appearance", "mode"],
        current: t === theme,
        keys: t === theme ? [] : ["T"],
      }),
    ),
  ];

  const story = [
    add("replay", { kind: "replay" }, {
      label: "Replay the story",
      lead: { kind: "icon", icon: "retry" },
      keywords: ["restart", "rewind", "story"],
      keys: ["R"],
    }),
  ];

  const active = activeOrder.flatMap((state) => workItems.filter((_, i) => works[i]?.state === state));

  return {
    groups: [
      { id: "go", label: "Go to", items: goTo },
      { id: "works", label: "Works", items: workItems },
      { id: "appearance", label: "Appearance", items: appearance },
      { id: "story", label: "Story", items: story },
    ],
    suggestions: [
      { id: "go", label: "Go to", items: goTo },
      { id: "active", label: "Active", items: active },
      { id: "appearance", label: "Appearance", items: appearance },
      { id: "story", label: "Story", items: story },
    ],
    commands,
  };
}

import type { IconName } from "../../kit";

export type ScreenId = "home" | "library" | "work" | "nodes" | "kit";

export interface ScreenMeta {
  id: ScreenId;
  title: string;
  icon: IconName;
  key: string;
  parent?: ScreenId;
}

export const screens = {
  home: { id: "home", title: "Home", icon: "home", key: "h" },
  library: { id: "library", title: "Library", icon: "library", key: "l" },
  work: { id: "work", title: "Work", icon: "work", key: "w", parent: "library" },
  nodes: { id: "nodes", title: "Nodes", icon: "nodes", key: "n" },
  kit: { id: "kit", title: "Kit", icon: "kit", key: "k" },
} as const satisfies Record<ScreenId, ScreenMeta>;

export const screenIds = Object.keys(screens) as ScreenId[];
export const navScreens: readonly ScreenId[] = ["home", "library", "nodes", "kit"];

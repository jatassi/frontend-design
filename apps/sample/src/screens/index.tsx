import type { ComponentType } from "react";
import { History } from "./history";
import { Home } from "./home";
import { KitScreen } from "./kit";
import { Library } from "./library";
import type { ScreenId } from "./meta";
import { Nodes } from "./nodes";
import { Work } from "./work";

export const screenViews: Record<ScreenId, ComponentType> = {
  home: Home,
  library: Library,
  work: Work,
  nodes: Nodes,
  history: History,
  kit: KitScreen,
};

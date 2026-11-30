import type { ComponentType } from "react";

export interface KitSection {
  id: string;
  title: string;
  description?: string;
  order: number;
  Component: ComponentType;
}

import type { ArtworkId } from "../../artwork/types";
import type { IconName } from "../../icons";
import type { Status } from "../../primitives/status-mark";
export type PaletteLead = {
    kind: "icon";
    icon: IconName;
} | {
    kind: "poster";
    art: ArtworkId | null;
};
export interface PaletteItem {
    id: string;
    label: string;
    detail?: string;
    keywords?: readonly string[];
    lead?: PaletteLead;
    state?: {
        word: string;
        status?: Exclude<Status, "wait">;
    };
    current?: boolean;
    keys?: readonly string[];
}
export interface PaletteGroup {
    id: string;
    label: string;
    items: readonly PaletteItem[];
}
export interface PaletteOrigin {
    x: number;
    y: number;
}

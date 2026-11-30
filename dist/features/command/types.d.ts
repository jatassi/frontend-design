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
    detail?: string | undefined;
    keywords?: readonly string[] | undefined;
    lead?: PaletteLead | undefined;
    state?: {
        word: string;
        status?: Exclude<Status, "wait">;
    } | undefined;
    current?: boolean | undefined;
    keys?: readonly string[] | undefined;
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
export interface PaletteCopy {
    title: string;
    search: string;
    placeholder: string;
    cancel: string;
    escape: string;
    empty: (query: string) => string;
    current: string;
}

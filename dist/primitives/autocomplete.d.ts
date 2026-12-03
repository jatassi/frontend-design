import { type ReactNode } from "react";
import type { ArtworkId } from "../artwork/types";
import "./room";
export interface AutocompleteRow {
    key: string;
    title: string;
    meta: string;
    tag: string;
    art: ArtworkId | null;
}
export interface AutocompleteGroup {
    key: string;
    label: string;
    rows: readonly AutocompleteRow[];
    note?: ReactNode;
}
export interface AutocompleteProps {
    label: string;
    value: string;
    onValueChange: (value: string) => void;
    groups: readonly AutocompleteGroup[];
    onPick: (row: AutocompleteRow) => void;
    onSubmit: () => void;
    fills: "float" | "page";
    placeholder?: string | undefined;
}
export declare function Autocomplete({ label, value, onValueChange, groups, onPick, onSubmit, fills, placeholder }: AutocompleteProps): ReactNode;

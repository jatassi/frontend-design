import { type ReactNode } from "react";
import type { PaletteGroup, PaletteOrigin } from "./types";
export interface CommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    groups: readonly PaletteGroup[];
    suggestions?: readonly PaletteGroup[];
    onRun: (id: string) => void;
    origin?: PaletteOrigin | null;
}
export declare function CommandPalette({ open, onOpenChange, ...rest }: CommandPaletteProps): ReactNode;

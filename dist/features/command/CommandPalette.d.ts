import { type ReactNode } from "react";
import type { PaletteCopy, PaletteGroup, PaletteOrigin } from "./types";
export interface CommandPaletteProps {
    copy: PaletteCopy;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    groups: readonly PaletteGroup[];
    suggestions?: readonly PaletteGroup[] | undefined;
    onRun: (id: string) => void;
    origin?: PaletteOrigin | null | undefined;
    query?: string | undefined;
    onQueryChange?: ((query: string) => void) | undefined;
}
export declare function CommandPalette({ open, onOpenChange, ...rest }: CommandPaletteProps): ReactNode;

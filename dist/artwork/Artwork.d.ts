import { type ReactNode } from "react";
import type { ArtKind, ArtworkId } from "./types";
export interface ArtworkProps {
    id: ArtworkId | null;
    title: string;
    kind?: ArtKind;
    className?: string;
}
export declare function Artwork({ id, title, kind, className }: ArtworkProps): ReactNode;
export declare function ArtworkSkeleton({ kind, className }: {
    kind?: ArtKind;
    className?: string;
}): ReactNode;

import { type ReactNode } from "react";
import { type ArtKind, type ArtworkId } from "./types";
export interface ArtworkProps {
    id: ArtworkId | null;
    title: string;
    kind?: ArtKind | undefined;
    className?: string | undefined;
}
export declare function Artwork(props: ArtworkProps): ReactNode;
export declare function ArtworkSkeleton({ kind, className }: {
    kind?: ArtKind | undefined;
    className?: string | undefined;
}): ReactNode;

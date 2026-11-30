import type { ReactNode } from "react";
export declare function initials(name: string): string;
export interface AvatarProps {
    name: string;
    src?: string | undefined;
    size?: number | undefined;
}
export declare function Avatar({ name, src, size }: AvatarProps): ReactNode;

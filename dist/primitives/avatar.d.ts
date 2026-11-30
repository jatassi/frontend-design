import type { ReactNode } from "react";
export declare function initials(name: string): string;
export interface AvatarProps {
    name: string;
    src?: string;
    size?: number;
}
export declare function Avatar({ name, src, size }: AvatarProps): ReactNode;

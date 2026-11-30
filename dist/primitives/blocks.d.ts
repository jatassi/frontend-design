import type { ReactNode } from "react";
import { type IconName } from "../icons";
export interface Stat {
    label: string;
    value: ReactNode;
    fact?: ReactNode;
}
export declare function Stats({ items }: {
    items: readonly Stat[];
}): ReactNode;
export interface EmptyStateProps {
    icon: IconName;
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}
export declare function EmptyState({ icon, title, children, action }: EmptyStateProps): ReactNode;
export interface StandaloneCardProps {
    title: ReactNode;
    count?: ReactNode;
    className?: string | undefined;
    children: ReactNode;
}
export declare function StandaloneCard({ title, count, className, children }: StandaloneCardProps): ReactNode;
export interface LiveNumberProps {
    value: number;
    format?: ((n: number) => string) | undefined;
}
export declare function LiveNumber({ value, format }: LiveNumberProps): ReactNode;

import type { ReactNode } from "react";
import { type IconName } from "../icons";
export type ToastStatus = "ok" | "bad" | "run" | "info";
export interface ToastSpec {
    title: string;
    description?: string;
    status?: ToastStatus;
    icon?: IconName;
    action?: {
        label: string;
        onAction: () => unknown;
    };
    duration?: number;
    id?: string;
}
export declare function toast({ title, description, status, icon, action, duration, id }: ToastSpec): string;
export declare function Toasts(): ReactNode;

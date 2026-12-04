import type { ReactNode } from "react";
import { type IconName } from "../icons";
export type ToastStatus = "ok" | "bad" | "run" | "info";
export interface ToastSpec {
    title: string;
    description?: string | undefined;
    status?: ToastStatus | undefined;
    icon?: IconName | undefined;
    action?: {
        label: string;
        onAction: () => unknown;
    } | undefined;
    duration?: number | undefined;
    id?: string | undefined;
}
declare function show({ title, description, status, icon, action, duration, id }: ToastSpec): string;
export declare const toast: typeof show & {
    dismiss(id: string): void;
};
export interface ToastsProps {
    label: string;
    dismissLabel: string;
    /** Keeps this many pixels at the bottom of the window clear of the desktop stack, such as for a bar floating there. */
    clear?: number | undefined;
}
export declare function Toasts({ label, dismissLabel, clear }: ToastsProps): ReactNode;
export {};

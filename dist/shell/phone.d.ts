import { type RenderProp } from "@ui-sdk/react/primitive";
import { type ComponentPropsWithRef, type ReactNode } from "react";
import { type IconName } from "../icons";
export interface PhoneShellProps {
    topBar: ReactNode;
    tabBar?: ReactNode;
    children: ReactNode;
}
export declare function PhoneShell({ topBar, tabBar, children }: PhoneShellProps): ReactNode;
export interface PhoneTopBarProps {
    title: ReactNode;
    compact: boolean;
    start?: ReactNode;
    end?: ReactNode;
}
export declare function PhoneTopBar({ title, compact, start, end }: PhoneTopBarProps): ReactNode;
export interface PhoneBackProps {
    label: string;
    render?: RenderProp | undefined;
}
export declare function PhoneBack({ label, render }: PhoneBackProps): ReactNode;
export interface PhoneBarButtonProps extends Omit<ComponentPropsWithRef<"button">, "children" | "className" | "aria-label"> {
    icon: IconName;
    label: string;
}
export declare function PhoneBarButton({ icon, label, type, ...props }: PhoneBarButtonProps): ReactNode;
export interface TabBarProps {
    label: string;
    current?: number | undefined;
    hidden?: boolean | undefined;
    children: ReactNode;
}
export declare function TabBar({ label, current, hidden, children }: TabBarProps): ReactNode;
export interface TabBarItemProps {
    icon: IconName;
    label: string;
    current?: boolean | undefined;
    badge?: ReactNode;
    backdrop?: ReactNode;
    render?: RenderProp | undefined;
}
export declare function TabBarItem({ icon, label, current, badge, backdrop, render }: TabBarItemProps): ReactNode;

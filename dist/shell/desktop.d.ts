import { type RenderProp } from "@ui-sdk/react/primitive";
import { type ComponentPropsWithRef, type ReactNode } from "react";
import { type IconName } from "../icons";
export interface DesktopShellProps {
    topBar: ReactNode;
    sidebar: ReactNode;
    collapsed?: boolean | undefined;
    children: ReactNode;
}
export declare function DesktopShell({ topBar, sidebar, collapsed, children }: DesktopShellProps): ReactNode;
export interface TopBarProps {
    brand: ReactNode;
    search?: ReactNode;
    children?: ReactNode;
}
export declare function TopBar({ brand, search, children }: TopBarProps): ReactNode;
export interface TopBarSearchProps extends Omit<ComponentPropsWithRef<"button">, "children" | "className"> {
    label: string;
    shortcut?: ReactNode;
}
export declare function TopBarSearch({ label, shortcut, type, ...props }: TopBarSearchProps): ReactNode;
export interface SidebarProps {
    label: string;
    children: ReactNode;
    foot?: ReactNode;
}
export declare function Sidebar({ label, children, foot }: SidebarProps): ReactNode;
export declare function SidebarGroup({ children }: {
    children: ReactNode;
}): ReactNode;
export declare function SidebarSeparator(): ReactNode;
export interface SidebarItemProps {
    icon: IconName;
    label: string;
    current?: boolean | undefined;
    trailing?: ReactNode;
    mark?: ReactNode;
    tooltip?: ReactNode;
    backdrop?: ReactNode;
    nested?: boolean | undefined;
    render?: RenderProp | undefined;
    children?: ReactNode;
}
export declare function SidebarItem({ icon, label, current, trailing, mark, tooltip, backdrop, nested, render, children }: SidebarItemProps): ReactNode;
export interface SidebarToggleProps {
    label: string;
    onClick: () => void;
}
export declare function SidebarToggle({ label, onClick }: SidebarToggleProps): ReactNode;
export interface InsetPanelProps extends Omit<ComponentPropsWithRef<"div">, "className" | "children"> {
    banner?: ReactNode;
    aside?: ReactNode;
    children: ReactNode;
}
export declare function InsetPanel({ banner, aside, children, ...scroller }: InsetPanelProps): ReactNode;

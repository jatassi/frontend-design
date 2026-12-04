import { Menu as Base, MenuCheckboxItem as BaseCheckboxItem, MenuContent as BaseContent, MenuContextTrigger as BaseContextTrigger, MenuItem as BaseItem } from "@ui-sdk/react/menu";
import { type ComponentProps, type ReactNode } from "react";
import { type IconName } from "../icons";
import "./room";
export { MenuGroup, MenuTrigger } from "@ui-sdk/react/menu";
type Cls = {
    className?: string | undefined;
};
export declare function Menu({ presentation, container, ...rest }: ComponentProps<typeof Base>): ReactNode;
export declare function MenuContextTrigger({ className, ...rest }: Omit<ComponentProps<typeof BaseContextTrigger>, "className"> & Cls): ReactNode;
export declare function MenuContent({ className, sideOffset, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode;
export interface MenuItemProps extends Omit<ComponentProps<typeof BaseItem>, "className" | "children"> {
    icon?: IconName | undefined;
    children: ReactNode;
    description?: ReactNode | undefined;
    className?: string | undefined;
}
export interface MenuCheckboxItemProps extends Omit<ComponentProps<typeof BaseCheckboxItem>, "className" | "children"> {
    children: ReactNode;
    description?: ReactNode | undefined;
    className?: string | undefined;
}
export declare function MenuItem({ icon, children, description, className, ...rest }: MenuItemProps): ReactNode;
export declare function MenuCheckboxItem({ children, description, className, ...rest }: MenuCheckboxItemProps): ReactNode;
export declare function MenuSeparator(): ReactNode;
export declare function MenuGroupLabel({ children }: {
    children: ReactNode;
}): ReactNode;

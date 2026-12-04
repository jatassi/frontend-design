import { Drawer, DrawerContent } from "@ui-sdk/react/drawer";
import type { ComponentProps, ReactNode } from "react";
import "./room";
export { DrawerClose as SheetClose, DrawerTrigger as SheetTrigger } from "@ui-sdk/react/drawer";
export type SheetProps = Omit<ComponentProps<typeof Drawer>, "side" | "physics">;
export declare function Sheet({ snapPoints, defaultSnapPoint, container, ...rest }: SheetProps): ReactNode;
export interface SheetContentProps extends Omit<ComponentProps<typeof DrawerContent>, "className" | "title"> {
    title: ReactNode;
    handleLabel: string;
    description?: ReactNode;
    actions?: ReactNode;
    foot?: ReactNode;
    className?: string | undefined;
    children?: ReactNode;
}
export declare function SheetContent({ title, handleLabel, description, actions, foot, className, children, ...rest }: SheetContentProps): ReactNode;

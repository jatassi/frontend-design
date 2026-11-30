import { Drawer, DrawerContent } from "@ui-sdk/react/drawer";
import type { ComponentProps, ReactNode } from "react";
export { DrawerClose as SheetClose, DrawerTrigger as SheetTrigger } from "@ui-sdk/react/drawer";
export type SheetProps = Omit<ComponentProps<typeof Drawer>, "side" | "physics">;
export declare function Sheet({ snapPoints, defaultSnapPoint, ...rest }: SheetProps): ReactNode;
export interface SheetContentProps extends Omit<ComponentProps<typeof DrawerContent>, "className" | "title"> {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
    children?: ReactNode;
}
export declare function SheetContent({ title, description, actions, className, children, ...rest }: SheetContentProps): ReactNode;

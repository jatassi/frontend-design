import {
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
} from "@ui-sdk/react/drawer";
import type { ComponentProps, ReactNode } from "react";
import { useEnv } from "../stage/react";
import { cx } from "./cx";
import { useRole } from "./surface";
import "./overlay.css";

export { DrawerClose as SheetClose, DrawerTrigger as SheetTrigger } from "@ui-sdk/react/drawer";

const physics = { response: 0.32, dampingRatio: 1 } as const;
const still = { response: 0.001, dampingRatio: 1 } as const;
const phoneSnaps = [0.55, 1] as const;

export type SheetProps = Omit<ComponentProps<typeof Drawer>, "side" | "physics">;

export function Sheet({ snapPoints, defaultSnapPoint, ...rest }: SheetProps): ReactNode {
  const { device, reduceMotion } = useEnv();
  const phone = device === "phone";
  return (
    <Drawer
      side={phone ? "bottom" : "right"}
      physics={reduceMotion ? still : physics}
      themeColor
      snapPoints={phone ? (snapPoints ?? [...phoneSnaps]) : undefined}
      defaultSnapPoint={phone ? (defaultSnapPoint ?? phoneSnaps[0]) : undefined}
      {...rest}
    />
  );
}

export interface SheetContentProps extends Omit<ComponentProps<typeof DrawerContent>, "className" | "title"> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function SheetContent({ title, description, actions, className, children, ...rest }: SheetContentProps): ReactNode {
  const { device } = useEnv();
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "sheet" });
  return (
    <>
      <DrawerBackdrop className="k-sheet-backdrop" />
      <DrawerContent ref={ref} className={cx("k-sheet", className)} {...attrs} {...rest}>
        {device === "phone" ? <DrawerHandle className="k-sheet-handle" aria-label="Resize" /> : null}
        <header className="k-sheet-head">
          <div>
            <DrawerTitle className="k-dialog-title">{title}</DrawerTitle>
            {description ? <DrawerDescription className="k-dialog-text">{description}</DrawerDescription> : null}
          </div>
          {actions}
        </header>
        <div className="k-sheet-body">{children}</div>
      </DrawerContent>
    </>
  );
}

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
import { pageBody } from "./body";
import { cx } from "./cx";
import "./room";

export { DrawerClose as SheetClose, DrawerTrigger as SheetTrigger } from "@ui-sdk/react/drawer";

const physics = { response: 0.32, dampingRatio: 1 } as const;
const still = { response: 0.001, dampingRatio: 1 } as const;
const phoneSnaps = [0.55, 1] as const;

export type SheetProps = Omit<ComponentProps<typeof Drawer>, "side" | "physics">;

export function Sheet({ snapPoints, defaultSnapPoint, container = pageBody(), ...rest }: SheetProps): ReactNode {
  const { device, reduceMotion } = useEnv();
  const phone = device === "phone";
  return (
    <Drawer
      side={phone ? "bottom" : "right"}
      physics={reduceMotion ? still : physics}
      themeColor
      container={container}
      {...(phone ? { snapPoints: snapPoints ?? [...phoneSnaps], defaultSnapPoint: defaultSnapPoint ?? phoneSnaps[0] } : {})}
      {...rest}
    />
  );
}

export interface SheetContentProps extends Omit<ComponentProps<typeof DrawerContent>, "className" | "title"> {
  title: ReactNode;
  handleLabel: string;
  description?: ReactNode;
  actions?: ReactNode;
  foot?: ReactNode;
  className?: string | undefined;
  children?: ReactNode;
}

export function SheetContent({ title, handleLabel, description, actions, foot, className, children, ...rest }: SheetContentProps): ReactNode {
  const { device } = useEnv();
  return (
    <>
      <DrawerBackdrop className="k-sheet-backdrop" />
      <DrawerContent className={cx("k-sheet", className)} data-role="sheet" data-rx="card" {...rest}>
        {device === "phone" ? <DrawerHandle className="k-sheet-handle" aria-label={handleLabel} /> : null}
        <header className="k-sheet-head">
          <div>
            <DrawerTitle className="k-dialog-title">{title}</DrawerTitle>
            {description ? <DrawerDescription className="k-dialog-text">{description}</DrawerDescription> : null}
          </div>
          {actions}
        </header>
        <div className="k-sheet-body" data-foot={foot ? "" : undefined}>
          {children}
        </div>
        {foot ? <div className="k-sheet-foot">{foot}</div> : null}
      </DrawerContent>
    </>
  );
}

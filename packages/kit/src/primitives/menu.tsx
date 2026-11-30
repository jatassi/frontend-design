import {
  Menu as Base,
  MenuCheckboxItem as BaseCheckboxItem,
  MenuContent as BaseContent,
  MenuContextTrigger as BaseContextTrigger,
  MenuGroupLabel as BaseGroupLabel,
  MenuItem as BaseItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuSeparator as BaseSeparator,
} from "@ui-sdk/react/menu";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { pageBody } from "./body";
import { cx } from "./cx";
import "./room";

export { MenuGroup, MenuTrigger } from "@ui-sdk/react/menu";

type Cls = { className?: string | undefined };

export function Menu({ presentation = "auto", container = pageBody(), ...rest }: ComponentProps<typeof Base>): ReactNode {
  return <Base presentation={presentation} container={container} {...rest} />;
}

export function MenuContextTrigger({ className, ...rest }: Omit<ComponentProps<typeof BaseContextTrigger>, "className"> & Cls): ReactNode {
  return <BaseContextTrigger className={cx("k-context", className)} {...rest} />;
}

export function MenuContent({ className, sideOffset = 6, ...rest }: Omit<ComponentProps<typeof BaseContent>, "className"> & Cls): ReactNode {
  return <BaseContent className={cx("k-float k-list", className)} sideOffset={sideOffset} data-role="float" data-rx="card" {...rest} />;
}

export interface MenuItemProps extends Omit<ComponentProps<typeof BaseItem>, "className" | "children"> {
  icon?: IconName | undefined;
  children: ReactNode;
  className?: string | undefined;
}

export function MenuItem({ icon, children, className, ...rest }: MenuItemProps): ReactNode {
  return (
    <BaseItem className={cx("k-item", className)} {...rest}>
      {icon ? (
        <MenuItemIcon className="k-item-icon">
          <Icon name={icon} size={14} />
        </MenuItemIcon>
      ) : null}
      <span className="k-item-label">{children}</span>
    </BaseItem>
  );
}

export function MenuCheckboxItem({ children, className, ...rest }: Omit<ComponentProps<typeof BaseCheckboxItem>, "className" | "children"> & Cls & { children: ReactNode }): ReactNode {
  return (
    <BaseCheckboxItem className={cx("k-item", className)} {...rest}>
      <span className="k-item-label">{children}</span>
      <MenuItemIndicator className="k-item-check">
        <Icon name="check" size={14} />
      </MenuItemIndicator>
    </BaseCheckboxItem>
  );
}

export function MenuSeparator(): ReactNode {
  return <BaseSeparator className="k-sep" />;
}

export function MenuGroupLabel({ children }: { children: ReactNode }): ReactNode {
  return <BaseGroupLabel className="k-group-label">{children}</BaseGroupLabel>;
}

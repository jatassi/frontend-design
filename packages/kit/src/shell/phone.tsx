import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { Children, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";
import { Icon, type IconName } from "../icons";

export interface PhoneShellProps {
  topBar: ReactNode;
  tabBar?: ReactNode;
  children: ReactNode;
}

export function PhoneShell({ topBar, tabBar, children }: PhoneShellProps): ReactNode {
  return (
    <div className="k-m-shell">
      {topBar}
      <main className="k-m-main">{children}</main>
      {tabBar}
    </div>
  );
}

export interface PhoneTopBarProps {
  title: ReactNode;
  compact: boolean;
  start?: ReactNode;
  end?: ReactNode;
}

export function PhoneTopBar({ title, compact, start, end }: PhoneTopBarProps): ReactNode {
  return (
    <header className="k-m-bar" data-compact={compact || undefined}>
      <div className="k-m-bar-bg" data-role="m-topbar" />
      <div className="k-m-edge k-m-edge-top" aria-hidden="true" />
      <div className="k-m-bar-start">{start}</div>
      <div className="k-m-bar-title" aria-hidden={!compact || undefined}>
        {title}
      </div>
      <div className="k-m-bar-end">{end}</div>
    </header>
  );
}

export interface PhoneBackProps {
  label: string;
  render?: RenderProp | undefined;
}

export function PhoneBack({ label, render }: PhoneBackProps): ReactNode {
  return renderElement(
    "a",
    {
      className: "k-m-back",
      "data-press": "",
      children: (
        <>
          <Icon name="chevron-left" size={18} />
          <span className="k-m-back-label">{label}</span>
        </>
      ),
    },
    render,
  );
}

export interface PhoneBarButtonProps extends Omit<ComponentPropsWithRef<"button">, "children" | "className" | "aria-label"> {
  icon: IconName;
  label: string;
}

export function PhoneBarButton({ icon, label, type = "button", ...props }: PhoneBarButtonProps): ReactNode {
  return (
    <button {...props} type={type} className="k-m-action" aria-label={label} data-press="">
      <Icon name={icon} size={18} />
    </button>
  );
}

export interface TabBarProps {
  label: string;
  current?: number | undefined;
  hidden?: boolean | undefined;
  children: ReactNode;
}

export function TabBar({ label, current, hidden = false, children }: TabBarProps): ReactNode {
  const tabs = Children.count(children);
  return (
    <>
      <div className="k-m-edge k-m-edge-bottom" data-hidden={hidden || undefined} aria-hidden="true" />
      <nav className="k-m-tabs" aria-label={label} data-role="m-tabbar" data-hidden={hidden || undefined} inert={hidden} style={{ "--tabs": tabs } as CSSProperties}>
        {current === undefined ? null : <span className="k-m-tab-pill" style={{ "--tab-i": current } as CSSProperties} aria-hidden="true" />}
        <ul className="k-m-tab-list">{children}</ul>
      </nav>
    </>
  );
}

export interface TabBarItemProps {
  icon: IconName;
  label: string;
  current?: boolean | undefined;
  badge?: ReactNode;
  backdrop?: ReactNode;
  render?: RenderProp | undefined;
}

export function TabBarItem({ icon, label, current, badge, backdrop, render }: TabBarItemProps): ReactNode {
  const tab = renderElement(
    "a",
    {
      className: "k-m-tab",
      "data-press": "",
      "aria-current": current ? "page" : undefined,
      children: (
        <>
          <Icon name={icon} size={20} />
          <span className="k-m-tab-label">{label}</span>
          {badge ? <span className="k-m-tab-badge">{badge}</span> : null}
        </>
      ),
    },
    render,
  );
  return (
    <li className="k-m-tab-item">
      {backdrop}
      {tab}
    </li>
  );
}

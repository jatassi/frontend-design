import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { createContext, use, type ComponentPropsWithRef, type ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { Tooltip } from "../primitives/tooltip";

const Collapsed = createContext(false);

export interface DesktopShellProps {
  topBar: ReactNode;
  sidebar: ReactNode;
  collapsed?: boolean | undefined;
  children: ReactNode;
}

export function DesktopShell({ topBar, sidebar, collapsed = false, children }: DesktopShellProps): ReactNode {
  return (
    <Collapsed value={collapsed}>
      <div className="k-shell" data-collapsed={collapsed || undefined}>
        {topBar}
        <div className="k-shell-body">
          {sidebar}
          {children}
        </div>
      </div>
    </Collapsed>
  );
}

export interface TopBarProps {
  brand: ReactNode;
  search?: ReactNode;
  children?: ReactNode;
}

export function TopBar({ brand, search, children }: TopBarProps): ReactNode {
  return (
    <header className="k-topbar">
      <div className="k-topbar-brand">{brand}</div>
      <span className="k-topbar-spacer" />
      {search ? <div className="k-topbar-find">{search}</div> : null}
      {children ? <div className="k-topbar-end">{children}</div> : null}
    </header>
  );
}

export interface TopBarSearchProps extends Omit<ComponentPropsWithRef<"button">, "children" | "className"> {
  label: string;
  shortcut?: ReactNode;
}

export function TopBarSearch({ label, shortcut, type = "button", ...props }: TopBarSearchProps): ReactNode {
  return (
    <button {...props} type={type} className="k-topbar-search" data-press="">
      <Icon name="search" size={13} className="k-topbar-search-icon" />
      <span className="k-topbar-search-label">{label}</span>
      {shortcut}
    </button>
  );
}

export interface SidebarProps {
  label: string;
  children: ReactNode;
  foot?: ReactNode;
}

export function Sidebar({ label, children, foot }: SidebarProps): ReactNode {
  return (
    <div className="k-side">
      <nav className="k-side-nav" aria-label={label}>
        {children}
      </nav>
      {foot ? <div className="k-side-foot">{foot}</div> : null}
    </div>
  );
}

export function SidebarGroup({ children }: { children: ReactNode }): ReactNode {
  return <ul className="k-side-group">{children}</ul>;
}

export function SidebarSeparator(): ReactNode {
  return <hr className="k-side-sep" />;
}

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

function NavFace({ icon, label, trailing, mark }: Pick<SidebarItemProps, "icon" | "label" | "trailing" | "mark">): ReactNode {
  return (
    <>
      <span className="k-nav-icon">
        <Icon name={icon} />
        {mark ? <span className="k-nav-mark">{mark}</span> : null}
      </span>
      <span className="k-nav-label">{label}</span>
      {trailing ? <span className="k-nav-trail">{trailing}</span> : null}
    </>
  );
}

export function SidebarItem({ icon, label, current, trailing, mark, tooltip, backdrop, nested, render, children }: SidebarItemProps): ReactNode {
  const collapsed = use(Collapsed);
  const anchor = renderElement(
    "a",
    {
      className: "k-nav",
      "data-hover": "fill",
      "data-press": "",
      "data-nested": nested || undefined,
      "aria-current": current ? "page" : undefined,
      children: <NavFace icon={icon} label={label} trailing={trailing} mark={mark} />,
    },
    render,
  );
  return (
    <li className="k-side-item">
      {backdrop}
      <Tooltip content={tooltip ?? label} side="right" disabled={!collapsed}>
        {anchor}
      </Tooltip>
      {children}
    </li>
  );
}

export interface SidebarToggleProps {
  label: string;
  onClick: () => void;
}

export function SidebarToggle({ label, onClick }: SidebarToggleProps): ReactNode {
  const collapsed = use(Collapsed);
  return (
    <Tooltip content={label} side="right" disabled={!collapsed}>
      <button type="button" className="k-nav" data-hover="fill" data-press="" aria-expanded={!collapsed} onClick={onClick}>
        <NavFace icon="sidebar" label={label} />
      </button>
    </Tooltip>
  );
}

export interface InsetPanelProps extends Omit<ComponentPropsWithRef<"div">, "className" | "children"> {
  banner?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}

export function InsetPanel({ banner, aside, children, ...scroller }: InsetPanelProps): ReactNode {
  return (
    <div className="k-panel" data-role="panel">
      {banner}
      <div className="k-panel-body">
        <div tabIndex={0} {...scroller} className="k-panel-scroll">
          <main className="k-panel-content">{children}</main>
        </div>
        {aside ? <div className="k-panel-aside">{aside}</div> : null}
      </div>
    </div>
  );
}

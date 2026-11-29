import { useEffect, useRef, useState, type ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { Icon } from "../../kit";
import { openCommand } from "../command";
import { hrefFor } from "../harness/store";
import { navScreens, screens, type ScreenId } from "../screens/meta";
import { useRole } from "./surface";

function RailTip({ label, on, children }: { label: string; on: boolean; children: ReactNode }): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "tooltip" });
  return (
    <Tooltip delay={450} disabled={!on}>
      {children}
      <TooltipContent ref={ref} className="tip" side="right" sideOffset={8} {...attrs}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function NavItem({ id, active, collapsed }: { id: ScreenId; active: boolean; collapsed: boolean }): ReactNode {
  const meta = screens[id];
  return (
    <RailTip label={meta.title} on={collapsed}>
      <TooltipTrigger
        render={<a href={hrefFor({ screen: id })} />}
        className="d-nav"
        data-hover="fill"
        data-press=""
        aria-current={active ? "page" : undefined}
      >
        <Icon name={meta.icon} />
        <span className="d-lab">{meta.title}</span>
      </TooltipTrigger>
    </RailTip>
  );
}

function Crumb({ children, href }: { children: ReactNode; href?: string }): ReactNode {
  const [ref, attrs] = useRole<HTMLAnchorElement>({ role: "capsule" });
  return (
    <a ref={ref} href={href} className="d-crumb" data-hover={href ? "fill" : undefined} data-press={href ? "" : undefined} {...attrs}>
      {children}
    </a>
  );
}

function Search(): ReactNode {
  const [ref, attrs] = useRole<HTMLButtonElement>({ role: "capsule" });
  return (
    <button ref={ref} type="button" className="d-search" data-command-trigger="" data-press="" onClick={() => openCommand()} {...attrs}>
      <Icon name="search" size={13} />
      <span>Search</span>
      <kbd>⌘K</kbd>
    </button>
  );
}

function Account(): ReactNode {
  const [ref, attrs] = useRole<HTMLSpanElement>({ role: "capsule" });
  return (
    <span ref={ref} className="d-account" role="img" aria-label="Signed in as the admin" {...attrs}>
      <Icon name="user" size={13} />
    </span>
  );
}

function TopBar({ screen }: { screen: ScreenId }): ReactNode {
  const [ref, attrs] = useRole<HTMLElement>({ role: "topbar" });
  const meta = screens[screen];
  const trail: ScreenId[] = "parent" in meta ? [meta.parent, screen] : [screen];
  return (
    <header ref={ref} className="d-top" {...attrs}>
      <span className="d-mark" aria-hidden="true" />
      <span className="d-name">Slipstream sample</span>
      <nav className="d-crumbs" aria-label="Breadcrumb">
        <span className="d-slash" aria-hidden="true">/</span>
        <Crumb>
          <Icon name="nodes" size={14} className="d-crumb-icon" />
          <b>home</b>
        </Crumb>
        {trail.map((id) => (
          <span key={id} className="d-crumb-step">
            <span className="d-slash" aria-hidden="true">/</span>
            <Crumb href={hrefFor({ screen: id })}>{screens[id].title}</Crumb>
          </span>
        ))}
      </nav>
      <span className="d-spacer" />
      <Search />
      <Account />
    </header>
  );
}

function Sidebar({ screen, collapsed, onToggle }: { screen: ScreenId; collapsed: boolean; onToggle: () => void }): ReactNode {
  const [ref, attrs] = useRole<HTMLElement>({ role: "sidebar" });
  const current: ScreenId = "parent" in screens[screen] ? "library" : screen;
  return (
    <nav ref={ref} className="d-side" aria-label="Pages" {...attrs}>
      {navScreens.map((id) => (
        <NavItem key={id} id={id} active={id === current} collapsed={collapsed} />
      ))}
      <span className="d-spacer" />
      <RailTip label="Expand" on={collapsed}>
        <TooltipTrigger className="d-nav" data-hover="fill" data-press="" onClick={onToggle} aria-expanded={!collapsed}>
          <Icon name="sidebar" />
          <span className="d-lab">{collapsed ? "Expand" : "Collapse"}</span>
        </TooltipTrigger>
      </RailTip>
    </nav>
  );
}

function Panel({ screen, children }: { screen: ScreenId; children: ReactNode }): ReactNode {
  const [ref, attrs] = useRole<HTMLElement>({ role: "panel", stage: screen === "work" });
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [screen]);
  return (
    <main ref={ref} className="d-panel" {...attrs}>
      <div ref={scroller} className="d-scroll">
        <div className="d-content">{children}</div>
      </div>
    </main>
  );
}

export function DesktopShell({ screen, children }: { screen: ScreenId; children: ReactNode }): ReactNode {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="d-shell" data-collapsed={collapsed || undefined}>
      <TopBar screen={screen} />
      <div className="d-body">
        <Sidebar screen={screen} collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
        <Panel screen={screen}>{children}</Panel>
      </div>
    </div>
  );
}

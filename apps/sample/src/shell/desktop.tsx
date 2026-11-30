import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, Tooltip } from "@jatassi/kit";
import { openCommand } from "../command";
import { hrefFor } from "../harness/store";
import { navScreens, screens, type ScreenId } from "../screens/meta";

function NavItem({ id, active, collapsed }: { id: ScreenId; active: boolean; collapsed: boolean }): ReactNode {
  const meta = screens[id];
  return (
    <Tooltip content={meta.title} side="right" disabled={!collapsed}>
      <a href={hrefFor({ screen: id })} className="d-nav" data-hover="fill" data-press="" aria-current={active ? "page" : undefined}>
        <Icon name={meta.icon} />
        <span className="d-lab">{meta.title}</span>
      </a>
    </Tooltip>
  );
}

function Crumb({ children, href }: { children: ReactNode; href?: string }): ReactNode {
  return (
    <a href={href} className="d-crumb" data-hover={href ? "fill" : undefined} data-press={href ? "" : undefined}>
      {children}
    </a>
  );
}

function Search(): ReactNode {
  return (
    <button type="button" className="d-search" data-command-trigger="" data-press="" onClick={() => openCommand()}>
      <Icon name="search" size={13} />
      <span>Search</span>
      <kbd>⌘K</kbd>
    </button>
  );
}

function Account(): ReactNode {
  return (
    <span className="d-account" role="img" aria-label="Signed in as the admin">
      <Icon name="user" size={13} />
    </span>
  );
}

function TopBar({ screen }: { screen: ScreenId }): ReactNode {
  const meta = screens[screen];
  const trail: ScreenId[] = "parent" in meta ? [meta.parent, screen] : [screen];
  return (
    <header className="d-top">
      <span className="d-mark" aria-hidden="true" />
      <span className="d-name">SlipStream sample</span>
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
  const current: ScreenId = "parent" in screens[screen] ? "library" : screen;
  return (
    <nav className="d-side" aria-label="Pages">
      {navScreens.map((id) => (
        <NavItem key={id} id={id} active={id === current} collapsed={collapsed} />
      ))}
      <span className="d-spacer" />
      <Tooltip content="Expand" side="right" disabled={!collapsed}>
        <button type="button" className="d-nav" data-hover="fill" data-press="" onClick={onToggle} aria-expanded={!collapsed}>
          <Icon name="sidebar" />
          <span className="d-lab">{collapsed ? "Expand" : "Collapse"}</span>
        </button>
      </Tooltip>
    </nav>
  );
}

function Panel({ screen, children }: { screen: ScreenId; children: ReactNode }): ReactNode {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [screen]);
  return (
    <main className="d-panel" data-role="panel">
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

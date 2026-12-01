import { useEffect, useRef, useState, type ReactNode } from "react";
import { DesktopShell as Shell, Icon, InsetPanel, Kbd, Sidebar, SidebarGroup, SidebarItem, SidebarToggle, TopBar, TopBarSearch } from "@jatassi/kit";
import { openCommand } from "../command";
import { hrefFor } from "../harness/store";
import { navScreens, screens, type ScreenId } from "../screens/meta";

function Crumb({ children, href }: { children: ReactNode; href?: string }): ReactNode {
  return (
    <a href={href} className="d-crumb" data-hover={href ? "fill" : undefined} data-press={href ? "" : undefined}>
      {children}
    </a>
  );
}

function Brand({ screen }: { screen: ScreenId }): ReactNode {
  const meta = screens[screen];
  const trail: ScreenId[] = "parent" in meta ? [meta.parent, screen] : [screen];
  return (
    <>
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
    </>
  );
}

function Account(): ReactNode {
  return (
    <span className="d-account" role="img" aria-label="Signed in as the admin">
      <Icon name="user" size={13} />
    </span>
  );
}

function Pages({ screen, collapsed, onToggle }: { screen: ScreenId; collapsed: boolean; onToggle: () => void }): ReactNode {
  const current: ScreenId = "parent" in screens[screen] ? "library" : screen;
  return (
    <Sidebar label="Pages" foot={<SidebarToggle label={collapsed ? "Expand" : "Collapse"} onClick={onToggle} />}>
      <SidebarGroup>
        {navScreens.map((id) => (
          <SidebarItem key={id} icon={screens[id].icon} label={screens[id].title} current={id === current} render={<a href={hrefFor({ screen: id })} />} />
        ))}
      </SidebarGroup>
    </Sidebar>
  );
}

export function DesktopShell({ screen, children }: { screen: ScreenId; children: ReactNode }): ReactNode {
  const [collapsed, setCollapsed] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [screen]);
  return (
    <Shell
      collapsed={collapsed}
      topBar={
        <TopBar brand={<Brand screen={screen} />} search={<TopBarSearch label="Search" shortcut={<Kbd>⌘K</Kbd>} data-command-trigger="" onClick={() => openCommand()} />}>
          <Account />
        </TopBar>
      }
      sidebar={<Pages screen={screen} collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />}
    >
      <InsetPanel ref={scroller}>{children}</InsetPanel>
    </Shell>
  );
}

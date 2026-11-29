import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "../../kit";
import { openCommand } from "../command";
import { hrefFor } from "../harness/store";
import { navScreens, screens, type ScreenId } from "../screens/meta";
import { ShellPushed, ShellTitle } from "./page";
import { useRole } from "./surface";

const compactAfter = 40;

function useScrolledPast(px: number): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const read = (): void => setPast(window.scrollY > px);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, [px]);
  return past;
}

function Back({ to }: { to: ScreenId }): ReactNode {
  const [ref, attrs] = useRole<HTMLAnchorElement>({ role: "capsule" });
  return (
    <a ref={ref} href={hrefFor({ screen: to })} className="m-back" data-press="" {...attrs}>
      <Icon name="chevron-left" size={18} />
      <span>{screens[to].title}</span>
    </a>
  );
}

function Search(): ReactNode {
  const [ref, attrs] = useRole<HTMLButtonElement>({ role: "capsule" });
  return (
    <button ref={ref} type="button" className="m-search" aria-label="Search" data-command-trigger="" data-press="" onClick={() => openCommand()} {...attrs}>
      <Icon name="search" size={18} />
    </button>
  );
}

function Bar({ title, compact, back }: { title: string; compact: boolean; back?: ScreenId }): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "m-topbar" });
  return (
    <div className="m-bar" data-compact={compact || undefined}>
      <div ref={ref} className="m-bar-bg" {...attrs} />
      <div className="m-edge m-edge-top" aria-hidden="true" />
      {back ? <Back to={back} /> : null}
      <span className="m-bar-title" aria-hidden={!compact}>
        {title}
      </span>
      <Search />
    </div>
  );
}

function Tab({ id, active }: { id: ScreenId; active: boolean }): ReactNode {
  const meta = screens[id];
  return (
    <a href={hrefFor({ screen: id })} className="m-tab" aria-current={active ? "page" : undefined} data-press="">
      <Icon name={meta.icon} size={20} />
      <span>{meta.title}</span>
    </a>
  );
}

function TabBar({ current, hidden }: { current: ScreenId; hidden: boolean }): ReactNode {
  const [ref, attrs] = useRole<HTMLElement>({ role: "m-tabbar" });
  const [pillRef, pillAttrs] = useRole<HTMLSpanElement>({ role: "capsule" });
  const index = Math.max(0, navScreens.indexOf(current));
  return (
    <>
      <div className="m-edge m-edge-bottom" data-hidden={hidden || undefined} aria-hidden="true" />
      <nav ref={ref} className="m-tabs" aria-label="Pages" data-hidden={hidden || undefined} inert={hidden} {...attrs}>
        <span ref={pillRef} className="m-tab-pill" style={{ "--tab-i": index } as CSSProperties} aria-hidden="true" {...pillAttrs} />
        {navScreens.map((id) => (
          <Tab key={id} id={id} active={id === current} />
        ))}
      </nav>
    </>
  );
}

export function PhoneShell({ screen, children }: { screen: ScreenId; children: ReactNode }): ReactNode {
  const [title, setTitleState] = useState<string>(screens[screen].title);
  const setTitle = useCallback((t: string) => setTitleState(t), []);
  const compact = useScrolledPast(compactAfter);
  const meta = screens[screen];
  const parent = "parent" in meta ? meta.parent : undefined;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  return (
    <ShellTitle.Provider value={setTitle}>
      <ShellPushed.Provider value={parent !== undefined}>
        <div className="m-shell" data-pushed={parent ? "" : undefined}>
          <Bar title={title} compact={compact} back={parent} />
          <main className="m-main">{children}</main>
          <TabBar current={parent ?? screen} hidden={parent !== undefined} />
        </div>
      </ShellPushed.Provider>
    </ShellTitle.Provider>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import { PhoneBack, PhoneBarButton, PhoneShell as Shell, PhoneTopBar, TabBar, TabBarItem } from "@jatassi/kit";
import { openCommand } from "../command";
import { hrefFor } from "../harness/store";
import { navScreens, screens, type ScreenId } from "../screens/meta";
import { ShellPushed, ShellTitle } from "./page";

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

export function PhoneShell({ screen, children }: { screen: ScreenId; children: ReactNode }): ReactNode {
  const [title, setTitle] = useState<string>(screens[screen].title);
  const compact = useScrolledPast(compactAfter);
  const meta = screens[screen];
  const parent = "parent" in meta ? meta.parent : undefined;
  const current = parent ?? screen;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  return (
    <ShellTitle.Provider value={setTitle}>
      <ShellPushed.Provider value={parent !== undefined}>
        <Shell
          topBar={
            <PhoneTopBar
              title={title}
              compact={compact}
              start={parent ? <PhoneBack label={screens[parent].title} render={<a href={hrefFor({ screen: parent })} />} /> : null}
              end={<PhoneBarButton icon="search" label="Search" data-command-trigger="" onClick={() => openCommand()} />}
            />
          }
          tabBar={
            <TabBar label="Pages" current={Math.max(0, navScreens.indexOf(current))} hidden={parent !== undefined}>
              {navScreens.map((id) => (
                <TabBarItem key={id} icon={screens[id].icon} label={screens[id].title} current={id === current} render={<a href={hrefFor({ screen: id })} />} />
              ))}
            </TabBar>
          }
        >
          {children}
        </Shell>
      </ShellPushed.Provider>
    </ShellTitle.Provider>
  );
}

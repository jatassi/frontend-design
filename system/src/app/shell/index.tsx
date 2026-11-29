import type { ReactNode } from "react";
import { useEnv } from "../../kit";
import type { ScreenId } from "../screens/meta";
import { DesktopShell } from "./desktop";
import { PhoneShell } from "./phone";
import "./shell.css";

export { Page, type PageProps } from "./page";
export { useRole, type SurfaceAttrs } from "./surface";

export function Shell({ screen, children }: { screen: ScreenId; children: ReactNode }): ReactNode {
  const { device } = useEnv();
  return device === "phone" ? <PhoneShell screen={screen}>{children}</PhoneShell> : <DesktopShell screen={screen}>{children}</DesktopShell>;
}

import { createContext, useContext, useLayoutEffect, type ReactNode } from "react";
import { useEnv } from "../../kit";
import { useRole } from "./surface";

export const ShellTitle = createContext<(title: string) => void>(() => {});
export const ShellPushed = createContext(false);

export interface PageProps {
  title: string;
  status?: ReactNode;
  actions?: ReactNode;
  width?: "wide" | "narrow";
  children?: ReactNode;
}

function PushedPanel({ children }: { children?: ReactNode }): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "panel", motion: "scrolls" });
  return (
    <div ref={ref} className="m-panel" {...attrs}>
      {children}
    </div>
  );
}

function PhonePanel({ children }: { children?: ReactNode }): ReactNode {
  const pushed = useContext(ShellPushed);
  return pushed ? <PushedPanel>{children}</PushedPanel> : <div className="m-panel">{children}</div>;
}

export function Page({ title, status, actions, width = "wide", children }: PageProps): ReactNode {
  const { device } = useEnv();
  const setTitle = useContext(ShellTitle);
  useLayoutEffect(() => setTitle(title), [setTitle, title]);

  const head = (
    <header className="pg-head">
      <div className="pg-titles">
        <h1 className="pg-title">{title}</h1>
        {status ? <div className="pg-sub">{status}</div> : null}
      </div>
      {actions ? <div className="pg-actions">{actions}</div> : null}
    </header>
  );

  if (device === "phone")
    return (
      <div className="pg pg-phone">
        {head}
        <PhonePanel>{children}</PhonePanel>
      </div>
    );

  return (
    <div className="pg" data-width={width}>
      {head}
      {children}
    </div>
  );
}

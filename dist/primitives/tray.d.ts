import type { HTMLAttributes, ReactNode } from "react";
export interface TrayProps {
    title: ReactNode;
    lead?: ReactNode;
    count?: ReactNode;
    actions?: ReactNode;
    footer?: ReactNode;
    className?: string;
    children?: ReactNode;
}
export declare function Tray({ title, lead, count, actions, footer, className, children }: TrayProps): ReactNode;
export declare function TrayRow({ children, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    children: ReactNode;
    [data: `data-${string}`]: string | undefined;
}): ReactNode;

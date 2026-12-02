import { type HTMLAttributes, type ReactNode, type Ref } from "react";
export interface TrayProps {
    title: ReactNode;
    lead?: ReactNode;
    count?: ReactNode;
    actions?: ReactNode;
    footer?: ReactNode;
    id?: string | undefined;
    className?: string | undefined;
    children?: ReactNode;
}
export declare function Tray({ title, lead, count, actions, footer, id, className, children }: TrayProps): ReactNode;
export declare function TrayRow({ children, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
    children: ReactNode;
    ref?: Ref<HTMLDivElement> | undefined;
    [data: `data-${string}`]: string | undefined;
}): ReactNode;

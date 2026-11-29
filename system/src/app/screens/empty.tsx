import type { ReactNode } from "react";
import { Icon, type IconName } from "../../kit";

export function EmptyState({ icon, title, body, action }: { icon: IconName; title: string; body: string; action?: ReactNode }): ReactNode {
  return (
    <div className="empty">
      <span className="empty-ic">
        <Icon name={icon} />
      </span>
      <b>{title}</b>
      <p>{body}</p>
      {action}
    </div>
  );
}

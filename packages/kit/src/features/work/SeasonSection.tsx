import type { ReactNode } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../../primitives/collapsible";
import { Switch } from "../../primitives/switch";
import { Tray, TrayRow } from "../../primitives/tray";
import { EpisodeStrip, type StripCopy } from "./EpisodeStrip";
import type { SeasonView } from "./types";

export interface SeasonCopy {
  monitor: (season: SeasonView) => string;
  strip: StripCopy;
}

export interface SeasonSectionProps {
  view: SeasonView;
  copy: SeasonCopy;
  defaultOpen?: boolean | undefined;
  onMonitorChange?: ((on: boolean) => void) | undefined;
  actions?: ReactNode;
}

export function SeasonSection({ view, copy, defaultOpen, onMonitorChange, actions }: SeasonSectionProps): ReactNode {
  return (
    <Collapsible defaultOpen={defaultOpen ?? false}>
      <Tray
        className="wk-season-tray"
        title={
          <CollapsibleTrigger className="wk-season-toggle">
            <span className="wk-season-name">{view.label}</span>
            <span className="wk-season-tally">
              {view.tally} · {view.count}
            </span>
          </CollapsibleTrigger>
        }
        actions={
          <span className="wk-season-actions">
            {onMonitorChange ? (
              <Switch checked={view.monitored} onCheckedChange={onMonitorChange} aria-label={copy.monitor(view)} />
            ) : null}
            {actions}
          </span>
        }
      >
        <div className="wk-season-strip">
          <EpisodeStrip groups={[view.cells]} label={`${view.label}, ${view.tally}`} copy={copy.strip} />
        </div>
        <CollapsiblePanel className="wk-season-panel">
          {view.rows.map((r) => (
            <TrayRow key={r.key} className="wk-ep" data-off={r.monitored ? undefined : ""}>
              <span className="wk-ep-code">{r.code}</span>
              <span className="wk-ep-title">{r.title}</span>
              {r.airs ? <span className="wk-ep-airs">{r.airs}</span> : null}
              <span className="wk-ep-state">
                <span className="wk-dot" data-status={r.status} />
                <span>{r.word}</span>
              </span>
            </TrayRow>
          ))}
        </CollapsiblePanel>
      </Tray>
    </Collapsible>
  );
}

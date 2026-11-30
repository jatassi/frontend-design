import { useEffect, type ReactNode } from "react";
import { EdgeStrips, StageCanvas, Toasts } from "@jatassi/kit";
import { Command } from "./command";
import { toastsCopy } from "./map/copy";
import { Picker } from "./harness/picker";
import { markReadyWhenSettled } from "./harness/ready";
import { useHarness } from "./harness/store";
import { screenViews } from "./screens";
import { Shell } from "./shell";

export function App(): ReactNode {
  const { screen } = useHarness();
  const Screen = screenViews[screen];
  useEffect(() => void markReadyWhenSettled(), []);
  return (
    <div className="app-root">
      <StageCanvas />
      <div className="app-content">
        <Shell screen={screen}>
          <Screen />
        </Shell>
      </div>
      <Picker />
      <EdgeStrips />
      <Toasts {...toastsCopy} />
      <Command />
    </div>
  );
}

import { useEffect, type ReactNode } from "react";
import { StageCanvas, Toasts } from "../kit";
import { EdgeStrips } from "../kit/ambient";
import { Command } from "./command";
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
      <Toasts />
      <Command />
    </div>
  );
}

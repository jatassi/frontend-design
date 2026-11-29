import { presetOf, variants } from "../../kit";
import { screens, screenIds } from "../screens/meta";
import { replay, toggle } from "./clock";
import { getHarness, setHarness } from "./store";

function typing(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

function stepPreset(by: number): void {
  const s = getHarness();
  const i = variants.findIndex((v) => v.id === presetOf(s.colour, s.glass)?.id);
  const next = variants[(Math.max(i, 0) + by + variants.length) % variants.length];
  if (next) setHarness({ colour: next.colour, glass: next.glass });
}

export function onHarnessKey(e: KeyboardEvent): void {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || typing(e.target)) return;
  const preset = variants.find((v) => v.key === e.key);
  const screen = screenIds.find((id) => screens[id].key === e.key);
  if (preset) setHarness({ colour: preset.colour, glass: preset.glass });
  else if (screen) setHarness({ screen });
  else if (e.key === "ArrowRight") stepPreset(1);
  else if (e.key === "ArrowLeft") stepPreset(-1);
  else if (e.key === "t") setHarness({ theme: getHarness().theme === "dark" ? "light" : "dark" });
  else if (e.key === "r") replay();
  else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) toggle();
  else return;
  e.preventDefault();
}

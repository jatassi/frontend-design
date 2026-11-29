import { presetOf, variants } from "../../kit";
import { screens, screenIds } from "../screens/meta";
import { replay, toggle } from "./clock";
import { getHarness, setHarness } from "./store";

const owned = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='dialog'], [role='alertdialog'], [role='menu'], [role='listbox'], [data-slot$='popup']";
const pressable = "button, a[href], summary, [role], [tabindex]:not([tabindex='-1'])";

const closest = (target: EventTarget | null, selector: string): boolean => target instanceof Element && target.closest(selector) !== null;

function stepPreset(by: number): void {
  const s = getHarness();
  const i = variants.findIndex((v) => v.id === presetOf(s.colour, s.glass)?.id);
  const next = variants[(Math.max(i, 0) + by + variants.length) % variants.length];
  if (next) setHarness({ colour: next.colour, glass: next.glass });
}

export function onHarnessKey(e: KeyboardEvent): void {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || e.isComposing || closest(e.target, owned)) return;
  const onControl = closest(e.target, pressable);
  const preset = variants.find((v) => v.key === e.key);
  const screen = screenIds.find((id) => screens[id].key === e.key);
  if (preset) setHarness({ colour: preset.colour, glass: preset.glass });
  else if (screen) setHarness({ screen });
  else if (e.key === "ArrowRight" && !onControl) stepPreset(1);
  else if (e.key === "ArrowLeft" && !onControl) stepPreset(-1);
  else if (e.key === "t") setHarness({ theme: getHarness().theme === "dark" ? "light" : "dark" });
  else if (e.key === "r") replay();
  else if (e.key === " " && !onControl) toggle();
  else return;
  e.preventDefault();
}

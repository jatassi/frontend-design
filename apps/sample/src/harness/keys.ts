import { screens, screenIds } from "../screens/meta";
import { replay, toggle } from "./clock";
import { getHarness, setHarness } from "./store";

const owned = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='dialog'], [role='alertdialog'], [role='menu'], [role='listbox'], [data-slot$='popup']";
const pressable = "button, a[href], summary, [role], [tabindex]:not([tabindex='-1'])";

const closest = (target: EventTarget | null, selector: string): boolean => target instanceof Element && target.closest(selector) !== null;

export function onHarnessKey(e: KeyboardEvent): void {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || e.isComposing || closest(e.target, owned)) return;
  const onControl = closest(e.target, pressable);
  const screen = screenIds.find((id) => screens[id].key === e.key);
  if (screen) setHarness({ screen });
  else if (e.key === "t") setHarness({ theme: getHarness().theme === "dark" ? "light" : "dark" });
  else if (e.key === "r") replay();
  else if (e.key === " " && !onControl) toggle();
  else return;
  e.preventDefault();
}

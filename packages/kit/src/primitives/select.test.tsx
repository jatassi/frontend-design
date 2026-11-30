// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { Select } from "./select";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

const named = (el: Element): string => {
  const copy = el.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return copy.textContent ?? "";
};

it("leads each option and the chosen value with its mark, and keeps the label as the option's name", async () => {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  const options = [
    { value: "home", label: "home", leading: <i>Online</i> },
    { value: "seedbox", label: "seedbox", leading: <i>Offline</i> },
  ];
  await act(async () => root.render(<Select options={options} defaultValue="seedbox" label="Node" />));
  await act(async () => document.querySelector<HTMLElement>('[role="combobox"]')?.click());
  const rows = [...document.querySelectorAll('[role="option"]')].map((o) => [o.querySelector("i")?.textContent, named(o)]);
  expect(rows).toEqual([
    ["Online", "home"],
    ["Offline", "seedbox"],
  ]);
  const trigger = document.querySelector('[role="combobox"]');
  expect([trigger?.querySelector("i")?.textContent, trigger && named(trigger)]).toEqual(["Offline", "seedbox"]);
  await act(async () => root.unmount());
});

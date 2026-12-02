// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { Term } from "./term";

const still = { finished: Promise.resolve(), cancel() {}, finish() {}, onfinish: null, playState: "finished" };
Object.assign(Element.prototype, { getAnimations: () => [], animate: () => still });
Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

const definition = "Players outside your home can connect to it.";
const note = (): Element | undefined => [...document.querySelectorAll('[role="dialog"]')].find((el) => el.textContent === definition);

it("is one button described by its definition, which a press opens and a second press closes", async () => {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => root.render(<Term definition={definition}>Reachable</Term>));
  const button = document.querySelector("button");
  expect([button?.textContent, button?.getAttribute("aria-description"), note()]).toEqual(["Reachable", definition, undefined]);
  await act(async () => button?.click());
  expect([button?.getAttribute("aria-expanded"), note() !== undefined]).toEqual(["true", true]);
  await act(async () => button?.click());
  expect(button?.getAttribute("aria-expanded")).toBe("false");
  await act(async () => root.unmount());
});

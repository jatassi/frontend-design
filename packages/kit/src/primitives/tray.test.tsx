// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { Tray } from "./tray";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

it("is a region named by its title, at its own id", async () => {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => root.render(<Tray id="speed" title="Speed" count={2} />));
  const tray = document.getElementById("speed");
  const name = document.getElementById(tray?.getAttribute("aria-labelledby") ?? "")?.textContent;
  expect([tray?.tagName, name]).toEqual(["SECTION", "Speed"]);
  await act(async () => root.unmount());
});

// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { ExposureRoute, type ExposureRouteProps } from "./exposure";
import type { ExposureState, ExposureView } from "./types";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, ResizeObserver: class { observe(): void {} disconnect(): void {} } });

afterEach(() => document.body.replaceChildren());

const route = (state: ExposureState, more: Partial<ExposureView> = {}): ExposureView => ({
  id: "plex",
  title: "Plex",
  hops: ["Player", "Router", "home:32400"],
  path: "Hops of Plex",
  state,
  verdict: "Verdict",
  risk: "What is wrong",
  fix: "Fix it",
  ...more,
});

async function render(props: ExposureRouteProps): Promise<() => Promise<void>> {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => root.render(<ExposureRoute {...props} />));
  return () => act(async () => root.unmount());
}

const riskShown = (): boolean => [...document.querySelectorAll("p")].some((p) => p.textContent === "What is wrong" && p.closest('[aria-hidden="true"]') === null);

it.each<[ExposureState, boolean]>([
  ["exposed", true],
  ["fixing", true],
  ["safe", false],
  ["reachable", false],
  ["untested", false],
  ["unreachable", true],
])("a %s route shows its risk: %s", async (state, shown) => {
  const unmount = await render({ route: route(state) });
  expect(riskShown()).toBe(shown);
  await unmount();
});

it("makes each hop a button named by the caller, pressed when selected, that reports its index", async () => {
  const picked: number[] = [];
  const hops = ["Player", { label: "Router", name: "Router: Fails", status: "bad" as const, note: "port closed" }, "home:32400"];
  const unmount = await render({ route: route("unreachable", { hops }), selectedHop: 2, onSelectHop: (i) => picked.push(i) });
  const list = document.querySelector('[role="list"][aria-label="Hops of Plex"]');
  const buttons = [...(list?.querySelectorAll("button") ?? [])];
  expect(buttons.map((b) => [b.getAttribute("aria-label") ?? b.textContent, b.getAttribute("aria-pressed")])).toEqual([
    ["Player", "false"],
    ["Router: Fails", "false"],
    ["home:32400", "true"],
  ]);
  await act(async () => buttons[1]?.click());
  expect(picked).toEqual([1]);
  await unmount();
});

it("draws the hops as one picture named by the path without onSelectHop", async () => {
  const unmount = await render({ route: route("safe") });
  expect(document.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("Hops of Plex");
  expect(document.querySelectorAll("button:not([disabled])")).toHaveLength(0);
  await unmount();
});

it("gives a defined verdict a focus stop described by its definition, and puts the actions beside it", async () => {
  const unmount = await render({
    route: route("reachable", { definition: "Players outside your home can connect to it." }),
    actions: <button type="button">Plex actions</button>,
  });
  const term = document.querySelector('[aria-description="Players outside your home can connect to it."]');
  expect(term?.getAttribute("tabindex")).toBe("0");
  expect(term?.textContent).toBe("Verdict");
  expect(document.querySelector("button")?.textContent).toBe("Plex actions");
  await unmount();
});

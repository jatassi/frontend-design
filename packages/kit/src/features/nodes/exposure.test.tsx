// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { ExposureRoute, type ExposureRouteProps } from "./exposure";
import type { ExposureState, ExposureView } from "./types";

Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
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
  ["unreachable", true],
  ["unchecked", false],
])("a %s route shows its risk: %s", async (state, shown) => {
  const unmount = await render({ route: route(state) });
  expect(riskShown()).toBe(shown);
  await unmount();
});

it("makes each hop a button named by its label, result and note, pressed when selected, that reports its index", async () => {
  const picked: number[] = [];
  const hops = ["Player", { label: "Router", result: "Fails", status: "bad" as const, note: "port closed" }, "home:32400"];
  const unmount = await render({ route: route("unreachable", { hops }), selectedHop: 2, onSelectHop: (i) => picked.push(i) });
  const list = document.querySelector('[role="list"][aria-label="Hops of Plex"]');
  const buttons = [...(list?.querySelectorAll("button") ?? [])];
  expect(buttons.map((b) => [b.getAttribute("aria-label"), b.textContent, b.getAttribute("aria-pressed")])).toEqual([
    [null, "Player", "false"],
    [null, "Router, Fails port closed", "false"],
    [null, "home:32400", "true"],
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

it("makes the verdict, the kind and the untested chip defined terms, and puts the actions after them", async () => {
  const unmount = await render({
    route: route("reachable", {
      definition: "Players outside your home can connect to it.",
      kind: { label: "Direct", definition: "Players connect straight to your home." },
      untested: { label: "Not tested", definition: "No Node outside your home has connected to it yet." },
    }),
    actions: <button type="button">Plex actions</button>,
  });
  const buttons = [...document.querySelectorAll("button:not([disabled])")].map((b) => [b.textContent, b.getAttribute("aria-description")]);
  expect(buttons).toEqual([
    ["Direct", "Players connect straight to your home."],
    ["Verdict", "Players outside your home can connect to it."],
    ["Not tested", "No Node outside your home has connected to it yet."],
    ["Plex actions", null],
  ]);
  await unmount();
});

it("draws a folded route as one line with no hops", async () => {
  const unmount = await render({ route: route("reachable", { folded: true, kind: { label: "Direct" } }), onSelectHop: () => {} });
  expect([document.querySelector('[aria-label="Hops of Plex"]'), document.body.textContent?.includes("Direct"), document.body.textContent?.includes("Verdict")]).toEqual([null, true, true]);
  await unmount();
});

it("passes other props to the row and holds the detail lines in it", async () => {
  const unmount = await render({ route: route("reachable"), id: "route-plex", detail: <p>Public address plex.example.com</p> });
  expect(document.getElementById("route-plex")?.textContent).toContain("Public address plex.example.com");
  await unmount();
});

it("draws an unchecked route with no verdict, hops or risk as its title alone", async () => {
  const unmount = await render({ route: { id: "plex", title: "Plex", hops: [], path: "Hops of Plex", state: "unchecked" } });
  expect([document.body.textContent, document.querySelector('[aria-label="Hops of Plex"]')]).toEqual(["Plex", null]);
  await unmount();
});

it.each<[number, boolean]>([
  [400, false],
  [200, true],
])("in a row %ipx wide, stacks seven hops' labels: %s", async (width, stacked) => {
  const rect = HTMLElement.prototype.getBoundingClientRect;
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const w = this.classList.contains("er-path") ? width : this.matches(".er-hop-label, .er-hop-note") ? (this.textContent ?? "").length * 6 : 9;
    return { ...rect.call(this), width: w };
  };
  const hops = ["Player", "DNS", "Relay", "TLS", "Connection", "Origin", { label: "Media Server", note: "not reached" }];
  const unmount = await render({ route: route("unreachable", { hops }) });
  const shown = document.querySelector('[aria-label="Hops of Plex"]')?.hasAttribute("data-stacked");
  HTMLElement.prototype.getBoundingClientRect = rect;
  await unmount();
  expect(shown).toBe(stacked);
});

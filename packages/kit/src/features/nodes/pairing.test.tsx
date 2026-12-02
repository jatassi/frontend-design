// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { PairingCard, type PairingCardProps } from "./pairing";
import type { PairingCopy, PairingView } from "./types";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, ResizeObserver: class { observe(): void {} disconnect(): void {} } });

afterEach(() => document.body.replaceChildren());

const copy: PairingCopy = {
  title: "Pair a Node",
  idle: { lead: (host) => `Pairs with ${host}`, start: "Create join code" },
  code: { label: "Join Code", copy: "Copy join code", copied: "Copied" },
  facts: { key: "Key", link: "Link", took: "Took" },
  choose: { paired: (node) => `${node} paired`, groups: "Roles", summary: (node) => node, add: (node) => `Add ${node}` },
};

const waiting: PairingView = {
  stage: "waiting",
  code: "QX7-41B",
  expires: "Expires in 10 min",
  line: "Waiting for the new Node",
  ways: {
    label: "Ways to use the code",
    items: [
      { title: "First-run page.", text: "Paste the code there." },
      { title: "Host command.", text: "On the new Node, run:", command: "slipstream join QX7-41B" },
    ],
  },
};
const paired: PairingView = { stage: "paired", node: "den", line: "den paired", key: "ed25519:4f2a", link: "Direct", took: "4 s" };
const { took: _, ...pairedUntimed } = paired;

async function render(props: Partial<PairingCardProps>): Promise<() => Promise<void>> {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => root.render(<PairingCard copy={copy} view={waiting} {...props} />));
  return () => act(async () => root.unmount());
}

const texts = (selector: string): string[] => [...document.querySelectorAll(selector)].map((el) => el.textContent ?? "");

it.each([
  ["card", true],
  ["plain", false],
] as const)("a %s pairing shows its own title: %s", async (variant, titled) => {
  const unmount = await render({ variant });
  expect(document.body.textContent?.includes("Pair a Node")).toBe(titled);
  await unmount();
});

it("lists the ways to use the code, each with its command", async () => {
  const unmount = await render({ variant: "plain" });
  const ways = [...(document.querySelector('ol[aria-label="Ways to use the code"]')?.children ?? [])];
  expect(ways.map((li) => [li.querySelector("b")?.textContent, li.querySelector("code")?.textContent ?? null])).toEqual([
    ["First-run page.", null],
    ["Host command.", "slipstream join QX7-41B"],
  ]);
  await unmount();
});

it.each<[string, PairingView, string[]]>([
  ["waiting", waiting, ["Revoke this code", "Revoke the code made at 14:02"]],
  ["paired", paired, []],
])("lists open codes with named revoke buttons while %s", async (_, view, names) => {
  const revoked: string[] = [];
  const unmount = await render({
    view,
    openCodes: {
      title: "Open Join Codes",
      revoke: "Revoke",
      codes: [
        { id: "a", title: "This code", meta: "Made 14:10 · Expires 14:20", revoke: "Revoke this code" },
        { id: "b", title: "Made 14:02", meta: "Expires 14:12", revoke: "Revoke the code made at 14:02", error: "The code is already used." },
      ],
      onRevoke: (id) => void revoked.push(id),
    },
  });
  const list = document.querySelector('ul[aria-label="Open Join Codes"]');
  const buttons = [...(list?.querySelectorAll("button") ?? [])];
  expect(buttons.map((b) => b.getAttribute("aria-label"))).toEqual(names);
  await act(async () => buttons[1]?.click());
  expect(revoked).toEqual(names.length === 0 ? [] : ["b"]);
  await unmount();
});

it.each([
  ["behind its button", false, ["Can't reach tower?"], false],
  ["open", true, [], true],
] as const)("shows the Node address %s", async (_, open, asks, shown) => {
  const unmount = await render({ address: { ask: "Can't reach tower?", open, content: <input aria-label="Node address" /> } });
  expect(texts("button").filter((t) => t === "Can't reach tower?")).toEqual(asks);
  expect(document.querySelector('[aria-label="Node address"]') !== null).toBe(shown);
  await unmount();
});

it("reveals the Node address on press and moves focus into it", async () => {
  const unmount = await render({ address: { ask: "Can't reach tower?", content: <input aria-label="Node address" /> } });
  const ask = [...document.querySelectorAll("button")].find((b) => b.textContent === "Can't reach tower?");
  await act(async () => ask?.click());
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Node address");
  await unmount();
});

it.each<[string, PairingView, string, boolean, string | null]>([
  ["loading", { stage: "loading", line: "Loading the Join Code" }, "Loading the Join Code", true, null],
  ["unshown", { stage: "unshown", line: "SlipStream shows a Join Code only once.", renew: "New Join Code" }, "SlipStream shows a Join Code only once.", true, "New Join Code"],
  ["expired", { stage: "expired", line: "This Join Code expired.", renew: "New Join Code" }, "This Join Code expired.", true, "New Join Code"],
  ["revoked", { stage: "revoked", line: "This Join Code was revoked.", renew: "New Join Code" }, "This Join Code was revoked.", true, "New Join Code"],
  ["paired with a time", paired, "Took", true, null],
  ["paired without a time", pairedUntimed as PairingView, "Took", false, null],
])("a %s stage shows %j: %s, with its one action", async (_, view, words, shown, action) => {
  let started = 0;
  const unmount = await render({ variant: "plain", view, onStart: () => void (started += 1) });
  expect(document.body.textContent?.includes(words)).toBe(shown);
  const button = [...document.querySelectorAll("button")].find((b) => b.textContent === action);
  await act(async () => button?.click());
  expect([button?.textContent ?? null, started]).toEqual([action, action === null ? 0 : 1]);
  await unmount();
});

// @vitest-environment happy-dom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { Autocomplete, type AutocompleteGroup, type AutocompleteRow } from "./autocomplete";

const still = { finished: Promise.resolve(), cancel() {}, finish() {}, onfinish: null, playState: "finished" };
Object.assign(Element.prototype, { getAnimations: () => [], animate: () => still });
Object.assign(document, { getAnimations: () => [] });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

const row = (key: string, title: string, tag: string): AutocompleteRow => ({ key, title, meta: "2024", tag, art: null });

const ready: AutocompleteGroup = { key: "ready", label: "Ready to watch", rows: [row("w1", "Salt Marsh", "Ready to watch")] };
const request: AutocompleteGroup = {
  key: "request",
  label: "Request",
  rows: [row("w2", "Salt Flats", "Request"), row("w3", "Saltwater", "Pending")],
  note: "Some results are missing.",
};
const limited: AutocompleteGroup = { key: "request", label: "Request", rows: [], note: "Try again in 30 seconds." };

interface Seen {
  picked: string[];
  submitted: number;
  text: () => string;
}

async function mount(groups: readonly AutocompleteGroup[]): Promise<Seen> {
  const seen: Seen = { picked: [], submitted: 0, text: () => input().value };
  function Host() {
    const [value, setValue] = useState("");
    return (
      <Autocomplete
        label="Search"
        value={value}
        onValueChange={setValue}
        groups={groups}
        onPick={(r) => seen.picked.push(r.key)}
        onSubmit={() => (seen.submitted += 1)}
        fills="float"
      />
    );
  }
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => root.render(<Host />));
  return seen;
}

const input = (): HTMLInputElement => document.querySelector<HTMLInputElement>('[role="combobox"]') as HTMLInputElement;

async function type(text: string): Promise<void> {
  const el = input();
  el.focus();
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function key(name: string): Promise<void> {
  await act(async () => {
    input().dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
}

const options = (): string[] => [...document.querySelectorAll('[role="option"]')].map((o) => o.querySelector(".k-ac-title")?.textContent ?? "");
const groupNames = (): string[] => [...document.querySelectorAll('[role="listbox"] [role="group"]')].map((g) => g.getAttribute("aria-labelledby") ?? "").map((id) => document.getElementById(id)?.textContent ?? "");
const described = (): string =>
  (input().getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" | ");

it.each([
  { name: "groups in order", groups: [ready, request], options: ["Salt Marsh", "Salt Flats", "Saltwater"], groups_: ["Ready to watch", "Request"], notes: "Some results are missing." },
  { name: "a group of only a note", groups: [ready, limited], options: ["Salt Marsh"], groups_: ["Ready to watch"], notes: "Try again in 30 seconds." },
  { name: "nothing to show", groups: [{ ...ready, rows: [] }], options: [], groups_: [], notes: "" },
])("draws $name", async ({ groups, options: want, groups_, notes }) => {
  await mount(groups);
  await type("sal");
  expect(options()).toEqual(want);
  expect(groupNames()).toEqual(groups_);
  expect(described()).toBe(notes);
});

it("picks a row without changing the text, submits on Enter with no row chosen, and closes on Escape", async () => {
  const seen = await mount([ready, request]);
  await type("sal");
  await key("ArrowDown");
  await key("ArrowDown");
  await key("Enter");
  expect([seen.picked, seen.text()]).toEqual([["w2"], "sal"]);
  await type("salt");
  await key("Enter");
  expect(seen.submitted).toBe(1);
  await type("salty");
  await key("Escape");
  expect([options(), seen.text()]).toEqual([[], "salty"]);
});

// @vitest-environment happy-dom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { CommandPalette } from "./CommandPalette";
import type { PaletteCopy, PaletteGroup } from "./types";

const still = { finished: Promise.resolve(), cancel() {}, finish() {}, onfinish: null, playState: "finished" };
Object.assign(Element.prototype, { getAnimations: () => [], animate: () => still });
Object.assign(document, { getAnimations: () => [] });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const copy: PaletteCopy = { title: "t", search: "s", placeholder: "p", cancel: "c", escape: "e", empty: () => "n", current: "k" };
const group = (...ids: string[]): PaletteGroup[] => [{ id: "g", label: "G", items: ids.map((id) => ({ id, label: id })) }];
const highlighted = (): string | null => document.querySelector(".kc-item[data-highlighted]")?.textContent ?? null;

afterEach(() => document.body.replaceChildren());

describe("CommandPalette highlight", () => {
  it.each([
    ["searching its own groups", false],
    ["showing groups the caller searched", true],
  ])("when %s, keeps the highlight while its item stays and falls back to the first item when it leaves", async (_, server) => {
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    const render = (groups: PaletteGroup[]) =>
      act(async () => root.render(<CommandPalette copy={copy} open onOpenChange={() => {}} groups={groups} onRun={() => {}} {...(server ? { onQueryChange: () => {} } : {})} />));

    await render([]);
    expect(highlighted()).toBe(null);

    await render(group("alpha", "bravo", "charlie"));
    expect(highlighted()).toBe("alpha");

    await act(async () => document.querySelector(".kc-input")?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })));
    expect(highlighted()).toBe("bravo");

    await render(group("delta", "bravo", "charlie"));
    expect(highlighted()).toBe("bravo");

    await render(group("echo", "charlie"));
    expect(highlighted()).toBe("echo");

    await act(async () => root.unmount());
  });

  it.each([
    ["searching its own groups", false],
    ["showing groups the caller searched", true],
  ])("when %s, keeps the first result shown for a query highlighted when a group arrives above it", async (_, server) => {
    const ran: string[] = [];
    function Host({ groups }: { groups: PaletteGroup[] }) {
      const [query, setQuery] = useState("");
      return <CommandPalette copy={copy} open onOpenChange={() => {}} groups={groups} onRun={(id) => ran.push(id)} {...(server ? { query, onQueryChange: setQuery } : {})} />;
    }
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    const render = (groups: PaletteGroup[]) => act(async () => root.render(<Host groups={groups} />));
    const input = () => document.querySelector<HTMLInputElement>(".kc-input");

    await render([]);
    await act(async () => {
      const field = input();
      if (!field) return;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, "alp");
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await render(group("alpha", "alps"));
    expect(highlighted()).toBe("alpha");

    await render([{ id: "add", label: "Add", items: [{ id: "alpine", label: "alpine" }] }, ...group("alpha", "alps")]);
    expect(document.querySelector(".kc-item")?.textContent).toBe("alpine");
    expect(highlighted()).toBe("alpha");

    await act(async () => input()?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })));
    expect(ran).toEqual(["alpha"]);

    await act(async () => root.unmount());
  });

  it("shows the caller's groups as given and reports the query", async () => {
    const asked: string[] = [];
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    await act(async () =>
      root.render(<CommandPalette copy={copy} open onOpenChange={() => {}} groups={group("See all results")} query="zz" onQueryChange={(q) => asked.push(q)} onRun={() => {}} />),
    );
    expect(highlighted()).toBe("See all results");
    const input = document.querySelector<HTMLInputElement>(".kc-input");
    expect(input?.value).toBe("zz");
    await act(async () => {
      if (!input) return;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "zzy");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(asked).toEqual(["zzy"]);
    await act(async () => root.unmount());
  });
});

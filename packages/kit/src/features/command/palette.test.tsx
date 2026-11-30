// @vitest-environment happy-dom
import { act } from "react";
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

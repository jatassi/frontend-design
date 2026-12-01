// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Artwork } from "./Artwork";
import { imageArtwork } from "./types";

class InView {
  constructor(private readonly callback: (entries: { isIntersecting: boolean }[]) => void) {}
  observe(): void {
    this.callback([{ isIntersecting: true }]);
  }
  disconnect(): void {}
}

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, IntersectionObserver: InView });

afterEach(() => document.body.replaceChildren());

async function show(node: React.ReactNode): Promise<void> {
  await act(async () => createRoot(document.body.appendChild(document.createElement("div"))).render(node));
}

function art(): HTMLElement {
  const el = document.querySelector<HTMLElement>("[role='img']");
  if (!el) throw new Error("no artwork rendered");
  return el;
}

async function fire(event: string): Promise<void> {
  await act(async () => art().querySelector("img")?.dispatchEvent(new Event(event)));
}

describe("Artwork", () => {
  it.each([
    ["load", "ready"],
    ["error", "painting"],
  ])("an image artwork that fires %s is %s, named by its title", async (event, state) => {
    await show(<Artwork id={imageArtwork("/art/a.jpg")} title="Violet Hour" />);
    expect(art().querySelector("img")?.getAttribute("src")).toBe("/art/a.jpg");
    await fire(event);
    expect(art().getAttribute("aria-label")).toBe("Violet Hour");
    expect(art().dataset["state"]).toBe(state);
    expect(art().querySelector("img") === null).toBe(event === "error");
  });

  it("a backdrop image that fails to load leaves nothing to paint", async () => {
    await show(<Artwork id={imageArtwork("/art/b.jpg")} title="Violet Hour" kind="backdrop" />);
    await fire("error");
    expect(art().dataset["state"]).toBe("missing");
  });
});

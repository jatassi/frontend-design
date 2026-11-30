// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Meter, type MeterProps } from "./meter";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

describe("Meter", () => {
  it.each<[string, Partial<MeterProps>, string]>([
    ["stays ink under its warning share", { value: 5, max: 10 }, "ink"],
    ["turns amber at its warning share", { value: 9, max: 10 }, "warn"],
    ["follows a custom warning share", { value: 5, max: 10, warnAt: 0.5 }, "warn"],
    ["takes a bad tone", { value: 2, max: 10, tone: "bad" }, "bad"],
    ["takes the tone it's given over its warning share", { value: 9, max: 10, tone: "ink" }, "ink"],
  ])("%s", async (_, props, tone) => {
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    await act(async () => root.render(<Meter value={0} max={10} label="Disk" {...props} />));
    expect(document.querySelector(".k-bar")?.getAttribute("data-tone")).toBe(tone);
    await act(async () => root.unmount());
  });
});

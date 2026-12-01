// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { NodeRoster } from "./roster";
import type { NodeRowView } from "./types";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

const node = (id: string): NodeRowView => ({ id, name: id, standing: "online", word: "Online", line: "", activity: "", roles: [] });

it("lists each Node in a named list, through the caller's link, with its actions and detail", async () => {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () =>
    root.render(
      <NodeRoster
        copy={{ title: "Nodes", list: "Every Node", roles: "Roles" }}
        nodes={[node("home"), node("seedbox")]}
        link={(n) => <a href={`/nodes/${n.id}`} />}
        actions={(n) => <button type="button">{`${n.name} actions`}</button>}
        detail={(n) => <ul aria-label={`What ${n.name} found`} />}
        footer={<button type="button">Add a Node</button>}
      />,
    ),
  );
  const list = document.querySelector('[role="list"][aria-label="Every Node"]');
  const rows = [...(list?.querySelectorAll('[role="listitem"]') ?? [])].map((row) => [
    row.querySelector("a")?.getAttribute("href"),
    row.querySelector("a ul")?.getAttribute("aria-label"),
    row.querySelector("button")?.textContent,
  ]);
  expect(rows).toEqual([
    ["/nodes/home", "What home found", "home actions"],
    ["/nodes/seedbox", "What seedbox found", "seedbox actions"],
  ]);
  expect(list?.querySelector("button")?.textContent).not.toBe("Add a Node");
  expect([...document.querySelectorAll("button")].at(-1)?.textContent).toBe("Add a Node");
  await act(async () => root.unmount());
});

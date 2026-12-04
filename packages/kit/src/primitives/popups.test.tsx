// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from "./alert-dialog";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuTrigger } from "./menu";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./popover";
import { Sheet, SheetContent } from "./sheet";

const still = { finished: Promise.resolve(), cancel() {}, finish() {}, onfinish: null, playState: "finished" };
Object.assign(Element.prototype, { getAnimations: () => [], animate: () => still });
Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

it.each<[string, string, ReactNode]>([
  ["Dialog", "dialog", <Dialog defaultOpen><DialogContent><DialogTitle>Edit</DialogTitle></DialogContent></Dialog>],
  ["AlertDialog", "alertdialog", <AlertDialog defaultOpen><AlertDialogContent><AlertDialogTitle>Delete?</AlertDialogTitle></AlertDialogContent></AlertDialog>],
  ["Sheet", "dialog", <Sheet defaultOpen><SheetContent title="Details" handleLabel="Resize">Body</SheetContent></Sheet>],
  ["Popover", "dialog", <Popover defaultOpen><li><PopoverTrigger>Why</PopoverTrigger></li><PopoverContent><PopoverTitle>Skipped</PopoverTitle></PopoverContent></Popover>],
  ["Menu", "menu", <Menu defaultOpen><li><MenuTrigger>Actions</MenuTrigger></li><MenuContent><MenuItem value="a">Search</MenuItem></MenuContent></Menu>],
])("%s placed in a list opens outside it, so the list holds only its items", async (_, role, popup) => {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () =>
    root.render(
      <ul>
        <li>Row</li>
        {popup}
      </ul>,
    ),
  );
  const list = document.querySelector("ul");
  expect([document.querySelector(`[role="${role}"]`) !== null, new Set([...(list?.children ?? [])].map((el) => el.tagName))]).toEqual([true, new Set(["LI"])]);
  await act(async () => root.unmount());
});

it("names a menu item by its first line and describes it by its second", async () => {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () =>
    root.render(
      <Menu defaultOpen>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem value="search" description="Every indexer">Search</MenuItem>
          <MenuCheckboxItem value="ipv6" description="Plex goes through the Relay Node">IPv6 is enough</MenuCheckboxItem>
          <MenuItem value="refresh">Refresh</MenuItem>
        </MenuContent>
      </Menu>,
    ),
  );
  const text = (id: string | null): string | null => id && (document.getElementById(id)?.textContent ?? null);
  const items = [...document.querySelectorAll('[role^="menuitem"]')].map((el) => [
    el.getAttribute("role"),
    text(el.getAttribute("aria-labelledby")) ?? el.textContent,
    text(el.getAttribute("aria-describedby")),
  ]);
  expect(items).toEqual([
    ["menuitem", "Search", "Every indexer"],
    ["menuitemcheckbox", "IPv6 is enough", "Plex goes through the Relay Node"],
    ["menuitem", "Refresh", null],
  ]);
  await act(async () => root.unmount());
});

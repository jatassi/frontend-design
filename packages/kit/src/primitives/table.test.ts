import { describe, expect, it } from "vitest";
import { sortRows, type TableColumns, type TableSort } from "./table";

interface Row {
  name: string;
  size: number;
}

const rows: readonly Row[] = [
  { name: "b", size: 2 },
  { name: "a", size: 2 },
  { name: "c", size: 1 },
];

const columns: TableColumns<Row> = [
  { id: "name", header: "Name", cell: (r) => r.name, compare: (a, b) => a.name.localeCompare(b.name) },
  { id: "size", header: "Size", cell: (r) => r.size, compare: (a, b) => a.size - b.size },
  { id: "note", header: "Note", cell: () => null },
];

describe("sortRows", () => {
  it.each<[string, TableSort | null, string]>([
    ["keeps the order with no sort", null, "bac"],
    ["sorts ascending", { column: "name", direction: "ascending" }, "abc"],
    ["sorts descending", { column: "name", direction: "descending" }, "cba"],
    ["keeps ties in their order", { column: "size", direction: "ascending" }, "cba"],
    ["keeps the order for a column with no compare", { column: "note", direction: "ascending" }, "bac"],
    ["keeps the order for an unknown column", { column: "gone", direction: "descending" }, "bac"],
  ])("%s", (_, sort, order) => {
    expect(sortRows(rows, columns, sort).map((r) => r.name).join("")).toBe(order);
  });
});

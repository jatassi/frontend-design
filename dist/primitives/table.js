import { Icon } from "../icons/Icon.js";
import { Checkbox } from "./checkbox.js";
import { cx } from "./cx.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/primitives/table.tsx
var pickTrack = "36px";
function tableTracks(columns, selectable = false) {
	return [...selectable ? [pickTrack] : [], ...columns.map((c) => c.width ?? "minmax(0, 1fr)")].join(" ");
}
function sortRows(rows, columns, sort) {
	const compare = sort ? columns.find((c) => c.id === sort.column)?.compare : void 0;
	if (!sort || !compare) return rows;
	const sign = sort.direction === "ascending" ? 1 : -1;
	return [...rows].sort((a, b) => sign * compare(a, b));
}
var nextSort = (sort, column) => sort?.column === column && sort.direction === "ascending" ? {
	column,
	direction: "descending"
} : {
	column,
	direction: "ascending"
};
function Header({ column, sort, onSortChange }) {
	const sorted = sort?.column === column.id ? sort.direction : void 0;
	const sortable = column.compare !== void 0 && onSortChange !== void 0;
	return /* @__PURE__ */ jsx("th", {
		className: "k-th",
		role: "columnheader",
		scope: "col",
		"data-col": column.id,
		"data-align": column.align,
		"aria-sort": sorted ?? (sortable ? "none" : void 0),
		children: sortable ? /* @__PURE__ */ jsxs("button", {
			type: "button",
			className: "k-th-sort",
			"data-sorted": sorted,
			onClick: () => onSortChange(nextSort(sort, column.id)),
			children: [column.header, /* @__PURE__ */ jsx(Icon, {
				name: sorted === "descending" ? "chevron-down" : "chevron-up",
				size: 12,
				className: "k-th-arrow"
			})]
		}) : column.header
	});
}
function toggle(set, key, on) {
	const next = new Set(set);
	if (on) next.add(key);
	else next.delete(key);
	return next;
}
function PickAll({ selection, keys }) {
	const all = selection.all ?? keys;
	const count = all.filter((k) => selection.selected.has(k)).length;
	return /* @__PURE__ */ jsx("th", {
		className: "k-td k-td-pick",
		role: "columnheader",
		scope: "col",
		children: /* @__PURE__ */ jsx(Checkbox, {
			"aria-label": selection.allLabel,
			checked: count === 0 ? false : count === all.length ? true : "indeterminate",
			onCheckedChange: (on) => selection.onSelectedChange(on === true ? new Set(all) : /* @__PURE__ */ new Set())
		})
	});
}
function Cells({ row, columns, span }) {
	const at = span ? columns.findIndex((c) => c.id === span.from) : -1;
	const spanned = span && at >= 0 ? span.cell(row) : null;
	const wide = columns.length - at;
	return /* @__PURE__ */ jsxs(Fragment, { children: [(spanned === null ? columns : columns.slice(0, at)).map((c) => /* @__PURE__ */ jsx("td", {
		className: "k-td",
		role: "cell",
		"data-col": c.id,
		"data-align": c.align,
		children: c.cell(row)
	}, c.id)), spanned === null ? null : /* @__PURE__ */ jsx("td", {
		className: "k-td",
		role: "cell",
		"data-span": "",
		colSpan: wide,
		style: { gridColumn: `span ${wide}` },
		children: spanned
	})] });
}
function Table({ label, columns, rows, rowKey, sort, onSortChange, selection, layout = { kind: "rows" }, rowProps, bodyRef, span, className }) {
	const keys = rows.map(rowKey);
	const style = { "--k-table-cols": tableTracks(columns, selection !== void 0) };
	return /* @__PURE__ */ jsxs("table", {
		className: cx("k-table", className),
		role: "table",
		"aria-label": label,
		"aria-rowcount": layout.kind === "virtual" ? layout.count + 1 : void 0,
		"data-layout": layout.kind,
		style,
		children: [/* @__PURE__ */ jsx("thead", {
			className: "k-thead",
			role: "rowgroup",
			children: /* @__PURE__ */ jsxs("tr", {
				className: "k-tr k-tr-head",
				role: "row",
				"aria-rowindex": layout.kind === "virtual" ? 1 : void 0,
				children: [selection ? /* @__PURE__ */ jsx(PickAll, {
					selection,
					keys
				}) : null, columns.map((c) => /* @__PURE__ */ jsx(Header, {
					column: c,
					sort,
					onSortChange
				}, c.id))]
			})
		}), /* @__PURE__ */ jsx("tbody", {
			ref: bodyRef,
			className: "k-tbody",
			role: "rowgroup",
			style: layout.kind === "virtual" ? { height: layout.height } : void 0,
			children: rows.map((row, i) => {
				const key = keys[i] ?? rowKey(row);
				const picked = selection?.selected.has(key) ?? false;
				return /* @__PURE__ */ jsxs("tr", {
					className: "k-tr",
					role: "row",
					"data-rx": "row",
					"data-selected": picked ? "" : void 0,
					...rowProps?.(row, i),
					children: [selection ? /* @__PURE__ */ jsx("td", {
						className: "k-td k-td-pick",
						role: "cell",
						children: /* @__PURE__ */ jsx(Checkbox, {
							"aria-label": selection.rowLabel(row),
							checked: picked,
							onCheckedChange: (on) => selection.onSelectedChange(toggle(selection.selected, key, on === true))
						})
					}) : null, /* @__PURE__ */ jsx(Cells, {
						row,
						columns,
						span
					})]
				}, key);
			})
		})]
	});
}
export { Table, sortRows, tableTracks };

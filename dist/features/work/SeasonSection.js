import { useState } from "react";
import { IconButton } from "../../primitives/button.js";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../../primitives/collapsible.js";
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover.js";
import { Switch } from "../../primitives/switch.js";
import { Table } from "../../primitives/table.js";
import { useEnv } from "../../stage/react.js";
import { Tray, TrayRow } from "../../primitives/tray.js";
import { EpisodeStrip } from "./EpisodeStrip.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/features/work/SeasonSection.tsx
function Detail({ detail }) {
	const [hovered, setHovered] = useState(false);
	return /* @__PURE__ */ jsxs(Popover, {
		openOnHover: detail.hover ?? false,
		closeDelay: 160,
		onOpenChange: (open, { reason }) => setHovered(open && reason === "trigger-hover"),
		children: [/* @__PURE__ */ jsx(PopoverTrigger, { render: /* @__PURE__ */ jsx(IconButton, {
			icon: "info",
			size: "sm",
			label: detail.label
		}) }), /* @__PURE__ */ jsx(PopoverContent, {
			"aria-label": detail.label,
			initialFocus: hovered ? "none" : "auto",
			finalFocus: hovered ? "none" : "trigger",
			children: detail.content
		})]
	});
}
function DetailCell({ column, row }) {
	const detail = column.detail?.(row) ?? null;
	if (detail === null) return column.cell(row);
	return /* @__PURE__ */ jsxs("span", {
		className: "wk-season-cell",
		children: [column.cell(row), /* @__PURE__ */ jsx(Detail, { detail })]
	});
}
function List({ rows, rowActions, virtual, rowProps }) {
	return /* @__PURE__ */ jsx("div", {
		role: "list",
		ref: virtual?.ref,
		className: "wk-season-rows",
		"data-layout": virtual ? "virtual" : void 0,
		style: virtual ? { height: virtual.height } : void 0,
		children: rows.map((r, i) => /* @__PURE__ */ jsxs(TrayRow, {
			role: "listitem",
			className: "wk-ep",
			"data-off": r.monitored ? void 0 : "",
			"aria-posinset": virtual ? virtual.first + i + 1 : void 0,
			"aria-setsize": virtual?.count,
			...rowProps?.(r, i),
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "wk-ep-code",
					children: r.code
				}),
				/* @__PURE__ */ jsx("span", {
					className: "wk-ep-title",
					children: r.title
				}),
				r.airs ? /* @__PURE__ */ jsx("span", {
					className: "wk-ep-airs",
					children: r.airs
				}) : null,
				/* @__PURE__ */ jsxs("span", {
					className: "wk-ep-state",
					children: [/* @__PURE__ */ jsx("span", {
						className: "wk-dot",
						"data-status": r.status
					}), /* @__PURE__ */ jsx("span", { children: r.word })]
				}),
				rowActions ? /* @__PURE__ */ jsx("span", {
					className: "wk-ep-actions",
					children: rowActions(r)
				}) : null
			]
		}, r.key))
	});
}
function Lead({ row, lead, rowActions }) {
	return /* @__PURE__ */ jsxs("span", {
		className: "wk-ep-lead",
		children: [lead ? /* @__PURE__ */ jsx("span", {
			className: "wk-ep-name",
			children: lead(row)
		}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
			className: "wk-ep-code",
			children: row.code
		}), /* @__PURE__ */ jsxs("span", {
			className: "wk-ep-name",
			children: [/* @__PURE__ */ jsx("span", {
				className: "wk-ep-title",
				children: row.title
			}), row.airs ? /* @__PURE__ */ jsx("span", {
				className: "wk-ep-airs",
				children: row.airs
			}) : null]
		})] }), rowActions ? /* @__PURE__ */ jsx("span", {
			className: "wk-ep-actions",
			children: rowActions(row)
		}) : null]
	});
}
function Cards({ label, matrix, rows, rowActions, virtual, rowProps }) {
	return /* @__PURE__ */ jsx("ul", {
		"aria-label": label,
		ref: virtual?.ref,
		className: "wk-season-cards",
		"data-layout": virtual ? "virtual" : void 0,
		style: virtual ? { height: virtual.height } : void 0,
		children: rows.map((r, i) => {
			const span = matrix.span?.(r) ?? null;
			return /* @__PURE__ */ jsxs("li", {
				className: "wk-card",
				"aria-label": matrix.name ? matrix.name(r) : `${r.code} ${r.title}`,
				"data-off": r.monitored ? void 0 : "",
				"aria-posinset": virtual ? virtual.first + i + 1 : void 0,
				"aria-setsize": virtual?.count,
				...rowProps?.(r, i),
				children: [/* @__PURE__ */ jsx(Lead, {
					row: r,
					lead: matrix.lead,
					rowActions
				}), span !== null ? /* @__PURE__ */ jsx("div", {
					className: "wk-card-span",
					children: span
				}) : matrix.columns.map((c) => /* @__PURE__ */ jsxs("div", {
					className: "wk-card-cell",
					"data-col": c.id,
					children: [/* @__PURE__ */ jsx("span", {
						className: "wk-card-head",
						children: c.header
					}), /* @__PURE__ */ jsx(DetailCell, {
						column: c,
						row: r
					})]
				}, c.id))]
			}, r.key);
		})
	});
}
function Matrix(props) {
	return useEnv().device === "phone" ? /* @__PURE__ */ jsx(Cards, { ...props }) : /* @__PURE__ */ jsx(MatrixTable, { ...props });
}
function MatrixTable({ label, matrix, rows, rowActions, virtual, rowProps }) {
	const episode = {
		id: "episode",
		header: matrix.episode,
		width: "minmax(180px, 1.4fr)",
		cell: (r) => /* @__PURE__ */ jsx(Lead, {
			row: r,
			lead: matrix.lead,
			rowActions
		})
	};
	const span = matrix.span;
	const columns = [episode, ...matrix.columns.map((c) => ({
		...c,
		cell: (r) => /* @__PURE__ */ jsx(DetailCell, {
			column: c,
			row: r
		})
	}))];
	const place = (r, i) => ({
		"data-off": r.monitored ? void 0 : "",
		...virtual ? { "aria-rowindex": virtual.first + i + 2 } : {},
		...rowProps?.(r, i)
	});
	return /* @__PURE__ */ jsx("div", {
		className: "wk-season-matrix",
		children: /* @__PURE__ */ jsx(Table, {
			label,
			columns,
			rows,
			rowKey: (r) => r.key,
			layout: virtual ? {
				kind: "virtual",
				height: virtual.height,
				count: virtual.count
			} : void 0,
			rowProps: place,
			bodyRef: virtual?.ref,
			span: span ? {
				from: matrix.columns[0].id,
				cell: span
			} : void 0
		})
	});
}
function SeasonSection({ view, copy, defaultOpen, open, onOpenChange, onMonitorChange, monitor, art, actions, matrix, rowActions, virtual, rowProps }) {
	const body = {
		rows: view.rows,
		rowActions,
		virtual,
		rowProps
	};
	const summary = [view.tally, view.count].filter(Boolean).join(" · ");
	return /* @__PURE__ */ jsx(Collapsible, {
		...open === void 0 ? { defaultOpen: defaultOpen ?? false } : { open },
		...onOpenChange ? { onOpenChange: (next) => onOpenChange(next) } : {},
		children: /* @__PURE__ */ jsxs(Tray, {
			className: "wk-season-tray",
			title: /* @__PURE__ */ jsxs(CollapsibleTrigger, {
				className: "wk-season-toggle",
				"data-art": art ? "" : void 0,
				children: [
					art ? /* @__PURE__ */ jsx("span", {
						className: "wk-season-art",
						"aria-hidden": "true",
						children: art
					}) : null,
					/* @__PURE__ */ jsx("span", {
						className: "wk-season-name",
						children: view.label
					}),
					summary ? /* @__PURE__ */ jsx("span", {
						className: "wk-season-tally",
						children: summary
					}) : null
				]
			}),
			actions: /* @__PURE__ */ jsxs("span", {
				className: "wk-season-actions",
				children: [monitor ?? (onMonitorChange ? /* @__PURE__ */ jsx(Switch, {
					checked: view.monitored,
					onCheckedChange: onMonitorChange,
					"aria-label": copy.monitor(view)
				}) : null), actions]
			}),
			children: [view.cells ? /* @__PURE__ */ jsx("div", {
				className: "wk-season-strip",
				children: /* @__PURE__ */ jsx(EpisodeStrip, {
					groups: [view.cells],
					label: view.tally ? `${view.label}, ${view.tally}` : view.label,
					copy: copy.strip
				})
			}) : null, /* @__PURE__ */ jsx(CollapsiblePanel, {
				className: "wk-season-panel",
				children: matrix ? /* @__PURE__ */ jsx(Matrix, {
					label: view.label,
					matrix,
					...body
				}) : /* @__PURE__ */ jsx(List, { ...body })
			})]
		})
	});
}
export { SeasonSection };

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../../primitives/collapsible.js";
import { Switch } from "../../primitives/switch.js";
import { Tray, TrayRow } from "../../primitives/tray.js";
import { EpisodeStrip } from "./EpisodeStrip.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/features/work/SeasonSection.tsx
function SeasonSection({ view, copy, defaultOpen, onMonitorChange, actions }) {
	return /* @__PURE__ */ jsx(Collapsible, {
		defaultOpen: defaultOpen ?? false,
		children: /* @__PURE__ */ jsxs(Tray, {
			className: "wk-season-tray",
			title: /* @__PURE__ */ jsxs(CollapsibleTrigger, {
				className: "wk-season-toggle",
				children: [/* @__PURE__ */ jsx("span", {
					className: "wk-season-name",
					children: view.label
				}), /* @__PURE__ */ jsxs("span", {
					className: "wk-season-tally",
					children: [
						view.tally,
						" · ",
						view.count
					]
				})]
			}),
			actions: /* @__PURE__ */ jsxs("span", {
				className: "wk-season-actions",
				children: [onMonitorChange ? /* @__PURE__ */ jsx(Switch, {
					checked: view.monitored,
					onCheckedChange: onMonitorChange,
					"aria-label": copy.monitor(view)
				}) : null, actions]
			}),
			children: [/* @__PURE__ */ jsx("div", {
				className: "wk-season-strip",
				children: /* @__PURE__ */ jsx(EpisodeStrip, {
					groups: [view.cells],
					label: `${view.label}, ${view.tally}`,
					copy: copy.strip
				})
			}), /* @__PURE__ */ jsx(CollapsiblePanel, {
				className: "wk-season-panel",
				children: view.rows.map((r) => /* @__PURE__ */ jsxs(TrayRow, {
					className: "wk-ep",
					"data-off": r.monitored ? void 0 : "",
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
						})
					]
				}, r.key))
			})]
		})
	});
}
export { SeasonSection };

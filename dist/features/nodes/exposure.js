import { useLayoutEffect, useRef, useState } from "react";
import { MorphText } from "../../motion/MorphText.js";
import { Button } from "../../primitives/button.js";
import { Chip } from "../../primitives/chip.js";
import { Spinner } from "../../primitives/spinner.js";
import { StatusMark } from "../../primitives/status-mark.js";
import { Term } from "../../primitives/term.js";
import { TrayRow } from "../../primitives/tray.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/features/nodes/exposure.tsx
var same = (a, b) => a.length === b.length && a.every((p, i) => p.x === b[i]?.x && p.y === b[i]?.y);
function useHopPoints(ref) {
	const [points, setPoints] = useState([]);
	useLayoutEffect(() => {
		const host = ref.current;
		if (!host) return;
		const measure = () => {
			const box = host.getBoundingClientRect();
			const next = [...host.querySelectorAll("[data-hop-dot]")].map((dot) => {
				const r = dot.getBoundingClientRect();
				return {
					x: Math.round(r.left + r.width / 2 - box.left),
					y: Math.round(r.top + r.height / 2 - box.top)
				};
			});
			setPoints((prev) => same(prev, next) ? prev : next);
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(host);
		return () => ro.disconnect();
	}, [ref]);
	return points;
}
function Reveal({ open, children }) {
	const last = useRef(children);
	if (open) last.current = children;
	return /* @__PURE__ */ jsx("div", {
		className: "er-reveal",
		"data-open": open || void 0,
		"aria-hidden": open ? void 0 : true,
		inert: !open,
		children: /* @__PURE__ */ jsx("div", {
			className: "er-reveal-in",
			children: last.current
		})
	});
}
var readings = {
	exposed: "problem",
	fixing: "fixing",
	safe: "fine",
	reachable: "fine",
	unreachable: "problem"
};
var hopOf = (hop) => typeof hop === "string" ? { label: hop } : hop;
function HopFace({ hop }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		hop.status ? /* @__PURE__ */ jsx("span", {
			className: "er-mark",
			"data-hop-dot": "",
			"aria-hidden": "true",
			children: /* @__PURE__ */ jsx(StatusMark, {
				status: hop.status,
				size: 14
			})
		}) : /* @__PURE__ */ jsx("span", {
			className: "er-dot",
			"data-hop-dot": "",
			"aria-hidden": "true"
		}),
		/* @__PURE__ */ jsx("span", {
			className: "er-hop-label",
			children: hop.label
		}),
		hop.note ? /* @__PURE__ */ jsx("span", {
			className: "er-hop-note",
			children: hop.note
		}) : null
	] });
}
var endOf = (i, count) => i === 0 ? "source" : i === count - 1 ? "far" : void 0;
function Hops({ route, selected, onSelect }) {
	const path = useRef(null);
	const points = useHopPoints(path);
	const hops = route.hops.map(hopOf);
	const line = /* @__PURE__ */ jsx("svg", {
		className: "er-line",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("polyline", { points: points.map((p) => `${p.x},${p.y}`).join(" ") })
	});
	if (!onSelect) return /* @__PURE__ */ jsxs("div", {
		ref: path,
		className: "er-path",
		role: "img",
		"aria-label": route.path,
		children: [line, hops.map((hop, i) => /* @__PURE__ */ jsx("span", {
			className: "er-hop",
			"data-end": endOf(i, hops.length),
			children: /* @__PURE__ */ jsx(HopFace, { hop })
		}, i))]
	});
	return /* @__PURE__ */ jsxs("div", {
		ref: path,
		className: "er-path",
		role: "list",
		"aria-label": route.path,
		children: [line, hops.map((hop, i) => /* @__PURE__ */ jsx("span", {
			className: "er-hop",
			role: "listitem",
			"data-end": endOf(i, hops.length),
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "er-hop-btn",
				"data-hover": "fill",
				"data-press": "",
				"aria-pressed": selected === i,
				"aria-label": hop.name,
				onClick: () => onSelect(i),
				children: /* @__PURE__ */ jsx(HopFace, { hop })
			})
		}, i))]
	});
}
var defined = (definition, look) => definition ? /* @__PURE__ */ jsx(Term, {
	definition,
	children: look
}) : look;
function Verdict({ route, status }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [defined(route.definition, /* @__PURE__ */ jsx(Chip, {
		status,
		dot: status !== void 0,
		children: /* @__PURE__ */ jsx(MorphText, { children: route.verdict })
	})), route.untested ? defined(route.untested.definition, /* @__PURE__ */ jsx(Chip, { children: route.untested.label })) : null] });
}
function ExposureRoute({ route, primary = false, onFix, onSelectHop, selectedHop, actions }) {
	const reading = readings[route.state];
	const severity = route.severity ?? "bad";
	const open = reading === "problem" || reading === "fixing";
	const fixing = reading === "fixing";
	const status = reading !== "fine" ? severity : route.untested ? void 0 : "ok";
	return /* @__PURE__ */ jsxs(TrayRow, {
		className: "er",
		"data-state": route.state,
		"data-folded": route.folded ? "" : void 0,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "er-top",
			children: [
				/* @__PURE__ */ jsxs("span", {
					className: "er-head",
					children: [/* @__PURE__ */ jsx("b", {
						className: "er-title",
						children: route.title
					}), route.kind ? /* @__PURE__ */ jsx("span", {
						className: "er-kind",
						children: defined(route.kind.definition, route.kind.label)
					}) : null]
				}),
				route.folded ? null : /* @__PURE__ */ jsx("div", {
					className: "er-route",
					children: /* @__PURE__ */ jsx(Hops, {
						route,
						selected: selectedHop,
						onSelect: onSelectHop
					})
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "er-verdict",
					children: [/* @__PURE__ */ jsx(Verdict, {
						route,
						status
					}), actions]
				})
			]
		}), /* @__PURE__ */ jsx(Reveal, {
			open,
			children: /* @__PURE__ */ jsxs("div", {
				className: "er-detail",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "er-risk",
					children: [/* @__PURE__ */ jsx(StatusMark, {
						status: severity,
						size: 16
					}), /* @__PURE__ */ jsx("span", { children: route.risk })]
				}), route.fix === void 0 ? null : /* @__PURE__ */ jsx(Button, {
					variant: primary ? "ink" : "secondary",
					className: "er-fix",
					disabled: !onFix,
					lead: fixing ? /* @__PURE__ */ jsx(Spinner, {}) : void 0,
					icon: fixing ? void 0 : "lock",
					onClick: fixing ? void 0 : onFix,
					children: route.fix
				})]
			})
		})]
	});
}
export { ExposureRoute };

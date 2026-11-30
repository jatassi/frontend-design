import { useLayoutEffect, useRef, useState } from "react";
import { MorphText } from "../../motion/MorphText.js";
import { Button } from "../../primitives/button.js";
import { Chip } from "../../primitives/chip.js";
import { Spinner } from "../../primitives/spinner.js";
import { StatusMark } from "../../primitives/status-mark.js";
import { TrayRow } from "../../primitives/tray.js";
import { jsx, jsxs } from "react/jsx-runtime";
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
function ExposureRoute({ route, primary = false, onFix }) {
	const path = useRef(null);
	const points = useHopPoints(path);
	const open = route.state !== "safe";
	const fixing = route.state === "fixing";
	return /* @__PURE__ */ jsxs(TrayRow, {
		className: "er",
		"data-state": route.state,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "er-top",
			children: [
				/* @__PURE__ */ jsx("b", {
					className: "er-title",
					children: route.title
				}),
				/* @__PURE__ */ jsx("div", {
					className: "er-route",
					children: /* @__PURE__ */ jsxs("div", {
						ref: path,
						className: "er-path",
						role: "img",
						"aria-label": route.hops.join(" to "),
						children: [/* @__PURE__ */ jsx("svg", {
							className: "er-line",
							"aria-hidden": "true",
							children: /* @__PURE__ */ jsx("polyline", { points: points.map((p) => `${p.x},${p.y}`).join(" ") })
						}), route.hops.map((hop, i) => /* @__PURE__ */ jsxs("span", {
							className: "er-hop",
							"data-end": i === 0 ? "source" : i === route.hops.length - 1 ? "far" : void 0,
							children: [/* @__PURE__ */ jsx("span", {
								className: "er-dot",
								"data-hop-dot": "",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", {
								className: "er-hop-label",
								children: hop
							})]
						}, hop))]
					})
				}),
				/* @__PURE__ */ jsx("span", {
					className: "er-verdict",
					children: /* @__PURE__ */ jsx(Chip, {
						status: route.state === "safe" ? "ok" : "bad",
						dot: true,
						children: /* @__PURE__ */ jsx(MorphText, { children: route.verdict })
					})
				})
			]
		}), /* @__PURE__ */ jsx(Reveal, {
			open,
			children: /* @__PURE__ */ jsxs("div", {
				className: "er-detail",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "er-risk",
					children: [/* @__PURE__ */ jsx(StatusMark, {
						status: "bad",
						size: 16
					}), /* @__PURE__ */ jsx("span", { children: route.risk })]
				}), /* @__PURE__ */ jsx(Button, {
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

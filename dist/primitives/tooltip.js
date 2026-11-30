import { Tooltip as Tooltip$1, TooltipContent, TooltipTrigger, createTooltipController } from "@ui-sdk/react/tooltip";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/tooltip.tsx
var off = ({ event }) => event?.target instanceof Element && event.target.closest("[data-tip-off]") !== null;
var tips = createTooltipController();
var delay = 450;
var gliding = /* @__PURE__ */ new Set([
	"left",
	"top",
	"width",
	"height"
]);
var hosted = false;
function host() {
	if (hosted) return;
	hosted = true;
	const el = document.createElement("div");
	el.className = "k-tip-host";
	document.body.append(el);
	createRoot(el).render(/* @__PURE__ */ jsx(Host, {}));
}
function Host() {
	const popup = useRef(null);
	const box = useRef(null);
	const sizer = useRef(null);
	const count = useRef(0);
	const glides = useRef(0);
	const [labels, setLabels] = useState([]);
	const [side, setSide] = useState("top");
	const fit = () => {
		const s = sizer.current;
		const b = box.current;
		if (!s || !b) return;
		const { width, height } = getComputedStyle(s);
		b.style.width = width;
		b.style.height = height;
		const current = b.lastElementChild;
		if (current instanceof HTMLElement) current.style.width = width;
	};
	useLayoutEffect(fit, [labels]);
	useLayoutEffect(() => {
		const s = sizer.current;
		if (!s) return;
		const observer = new ResizeObserver(fit);
		observer.observe(s);
		return () => observer.disconnect();
	}, []);
	const glide = () => {
		const el = popup.current;
		if (!el) return;
		el.dataset.glide = "";
		const token = ++glides.current;
		const settle = () => {
			const moving = el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSTransition && gliding.has(a.transitionProperty));
			Promise.allSettled(moving.map((a) => a.finished)).then(() => {
				if (token === glides.current) el.removeAttribute("data-glide");
			});
		};
		requestAnimationFrame(() => requestAnimationFrame(settle));
	};
	const onPayloadChange = (payload, details) => {
		const tip = payload;
		if (!tip || off(details)) {
			details.cancel();
			tips.close();
			return;
		}
		const el = popup.current;
		const moving = tips.isOpen() && el !== null && Number(getComputedStyle(el).opacity) > 0;
		if (moving) glide();
		const key = ++count.current;
		flushSync(() => {
			setLabels((prev) => {
				const last = prev[prev.length - 1];
				const next = {
					key,
					content: tip.content,
					enter: moving,
					leaving: false
				};
				return moving && last ? [{
					...last,
					leaving: true
				}, next] : [next];
			});
			setSide(tip.side);
		});
	};
	const current = labels[labels.length - 1];
	return /* @__PURE__ */ jsx(Tooltip$1, {
		controller: tips,
		delay,
		onPayloadChange,
		onOpenChange: (open, details) => {
			if (open && off(details)) details.cancel();
		},
		children: /* @__PURE__ */ jsxs(TooltipContent, {
			ref: popup,
			className: "k-tip",
			side,
			sideOffset: 6,
			children: [/* @__PURE__ */ jsx("span", {
				ref: box,
				className: "k-tip-box",
				"data-role": "tooltip",
				"aria-hidden": "true",
				children: labels.map((l) => /* @__PURE__ */ jsx("span", {
					className: "k-tip-label",
					"data-enter": l.enter && !l.leaving || void 0,
					"data-leaving": l.leaving || void 0,
					onAnimationEnd: l.leaving ? () => setLabels((prev) => prev.filter((p) => p.key !== l.key)) : void 0,
					children: l.content
				}, l.key))
			}), /* @__PURE__ */ jsx("span", {
				ref: sizer,
				className: "k-tip-sizer",
				children: current?.content
			})]
		})
	});
}
function Tooltip({ content, side = "top", disabled = false, children }) {
	useEffect(host, []);
	const payload = useMemo(() => ({
		content,
		side
	}), [content, side]);
	return /* @__PURE__ */ jsx(TooltipTrigger, {
		controller: tips,
		payload,
		render: children,
		"data-tip-off": disabled || void 0
	});
}
export { Tooltip };

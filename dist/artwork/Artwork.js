import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { outgrown, paintSize } from "./paint.js";
import { artwork, peekAnyArtwork, peekArtwork, titleCardArtwork } from "./store.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/artwork/Artwork.tsx
var nameOf = (id, title) => id ?? `title:${title}`;
function useArtSize(el) {
	const [size, setSize] = useState(null);
	const [near, setNear] = useState(false);
	useLayoutEffect(() => {
		if (!el) return;
		const take = (w, h) => {
			if (w < 1 || h < 1) return;
			const want = paintSize(w, h, window.devicePixelRatio);
			setSize((have) => outgrown(have, want) ? want : have);
		};
		const box = el.getBoundingClientRect();
		take(box.width, box.height);
		const ro = new ResizeObserver(([entry]) => entry && take(entry.contentRect.width, entry.contentRect.height));
		ro.observe(el);
		const io = new IntersectionObserver(([entry]) => entry && setNear(entry.isIntersecting), { rootMargin: "320px" });
		io.observe(el);
		return () => {
			ro.disconnect();
			io.disconnect();
		};
	}, [el]);
	return {
		size,
		near
	};
}
function Artwork({ id, title, kind = "poster", className }) {
	const [el, setEl] = useState(null);
	const canvas = useRef(null);
	const { size, near } = useArtSize(el);
	const name = nameOf(id, title);
	const titled = id === null && kind === "poster";
	const [shown, setShown] = useState(() => {
		const bitmap = peekAnyArtwork(name, kind);
		return bitmap ? {
			name,
			bitmap
		} : null;
	});
	const [missing, setMissing] = useState(null);
	const current = shown?.name === name ? shown.bitmap : null;
	const w = size?.w ?? 0;
	const h = size?.h ?? 0;
	useEffect(() => {
		if (!near || w < 1 || id === null && !titled) return;
		const want = {
			w,
			h
		};
		const hit = id ? peekArtwork(id, kind, want) : void 0;
		if (hit) {
			setShown({
				name,
				bitmap: hit
			});
			return;
		}
		let live = true;
		(id ? artwork(id, kind, want) : titleCardArtwork(title, want)).then((bitmap) => live && setShown({
			name,
			bitmap
		}), () => {
			if (!live) return;
			if (kind === "poster" && id) titleCardArtwork(title, want).then((bitmap) => live && setShown({
				name,
				bitmap
			}), () => live && setMissing(name));
			else setMissing(name);
		});
		return () => {
			live = false;
		};
	}, [
		id,
		kind,
		title,
		name,
		titled,
		near,
		w,
		h
	]);
	useLayoutEffect(() => {
		const c = canvas.current;
		if (!c || !current || w < 1) return;
		if (c.width !== w || c.height !== h) {
			c.width = w;
			c.height = h;
		}
		const ctx = c.getContext("2d");
		if (!ctx) return;
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(current, 0, 0, w, h);
	}, [
		current,
		w,
		h
	]);
	const status = current ? "ready" : missing === name || id === null && !titled ? "missing" : "painting";
	const classes = ["kit-art", className].filter(Boolean).join(" ");
	return /* @__PURE__ */ jsx("div", {
		ref: setEl,
		className: classes,
		"data-kind": kind,
		"data-state": status,
		role: "img",
		"aria-label": title,
		children: status === "missing" ? null : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
			className: "kit-art-skeleton",
			"aria-hidden": "true",
			children: /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx("span", {})] })
		}), /* @__PURE__ */ jsx("canvas", {
			ref: canvas,
			className: "kit-art-canvas",
			"aria-hidden": "true"
		})] })
	});
}
function ArtworkSkeleton({ kind = "poster", className }) {
	return /* @__PURE__ */ jsx("div", {
		className: ["kit-art", className].filter(Boolean).join(" "),
		"data-kind": kind,
		"data-state": "painting",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("span", {
			className: "kit-art-skeleton",
			children: /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx("span", {})] })
		})
	});
}
export { Artwork, ArtworkSkeleton };

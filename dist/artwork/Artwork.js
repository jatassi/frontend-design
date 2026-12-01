import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { outgrown, paintSize } from "./paint.js";
import { artwork, peekAnyArtwork, peekArtwork, titleCardArtwork, trackImage } from "./store.js";
import { imageSource } from "./types.js";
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
var skeleton = /* @__PURE__ */ jsx("span", {
	className: "kit-art-skeleton",
	"aria-hidden": "true",
	children: /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx("span", {})] })
});
var classesOf = (className) => ["kit-art", className].filter(Boolean).join(" ");
function Artwork(props) {
	const src = props.id === null ? null : imageSource(props.id);
	const [broken, setBroken] = useState(null);
	if (src === null) return /* @__PURE__ */ jsx(PaintedArt, { ...props });
	if (broken === src) return /* @__PURE__ */ jsx(PaintedArt, {
		...props,
		id: null
	});
	return /* @__PURE__ */ jsx(ImageArt, {
		...props,
		src,
		onBroken: () => setBroken(src)
	});
}
function ImageArt({ src, title, kind = "poster", className, onBroken }) {
	const [el, setEl] = useState(null);
	const image = useRef(null);
	const { near } = useArtSize(el);
	const [loaded, setLoaded] = useState(null);
	useLayoutEffect(() => {
		const img = image.current;
		if (!img) return;
		if (img.complete && img.naturalWidth > 0) setLoaded(src);
		else trackImage(img);
	}, [src, near]);
	return /* @__PURE__ */ jsxs("div", {
		ref: setEl,
		className: classesOf(className),
		"data-kind": kind,
		"data-state": loaded === src ? "ready" : "painting",
		role: "img",
		"aria-label": title,
		children: [skeleton, near && /* @__PURE__ */ jsx("img", {
			ref: image,
			className: "kit-art-canvas kit-art-image",
			src,
			alt: "",
			crossOrigin: "anonymous",
			decoding: "async",
			onLoad: () => setLoaded(src),
			onError: onBroken
		})]
	});
}
function PaintedArt({ id, title, kind = "poster", className }) {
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
	return /* @__PURE__ */ jsx("div", {
		ref: setEl,
		className: classesOf(className),
		"data-kind": kind,
		"data-state": status,
		role: "img",
		"aria-label": title,
		children: status === "missing" ? null : /* @__PURE__ */ jsxs(Fragment, { children: [skeleton, /* @__PURE__ */ jsx("canvas", {
			ref: canvas,
			className: "kit-art-canvas",
			"aria-hidden": "true"
		})] })
	});
}
function ArtworkSkeleton({ kind = "poster", className }) {
	return /* @__PURE__ */ jsx("div", {
		className: classesOf(className),
		"data-kind": kind,
		"data-state": "painting",
		"aria-hidden": "true",
		children: skeleton
	});
}
export { Artwork, ArtworkSkeleton };

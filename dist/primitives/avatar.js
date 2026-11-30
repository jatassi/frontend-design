import { Avatar as Avatar$1, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/avatar.tsx
function initials(name) {
	const words = name.trim().split(/\s+/).filter(Boolean);
	return ((words[0]?.[0] ?? "") + (words.length > 1 ? words[words.length - 1]?.[0] ?? "" : words[0]?.[1] ?? "")).toUpperCase();
}
function Avatar({ name, src, size = 24 }) {
	return /* @__PURE__ */ jsxs(Avatar$1, {
		className: "k-avatar",
		style: {
			width: size,
			height: size,
			fontSize: Math.round(size * .4)
		},
		children: [src ? /* @__PURE__ */ jsx(AvatarImage, {
			className: "k-avatar-img",
			src,
			alt: ""
		}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
			className: "k-avatar-initials",
			"aria-label": name,
			children: initials(name)
		})]
	});
}
export { Avatar, initials };

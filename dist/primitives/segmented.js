import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/segmented.tsx
function Segmented({ options, value, defaultValue, onValueChange, size = "md", ...rest }) {
	const pick = (next) => {
		const hit = options.find((o) => o.value === next);
		if (hit) onValueChange?.(hit.value);
	};
	return /* @__PURE__ */ jsxs(SegmentedControl, {
		className: "k-seg",
		"data-size": size,
		...value === void 0 ? {} : { value },
		...defaultValue === void 0 ? {} : { defaultValue },
		onValueChange: pick,
		...rest,
		children: [/* @__PURE__ */ jsx(SegmentedControlIndicator, { className: "k-seg-pill" }), options.map((o) => /* @__PURE__ */ jsx(SegmentedControlItem, {
			value: o.value,
			disabled: o.disabled ?? false,
			className: "k-seg-item",
			children: o.label
		}, o.value))]
	});
}
export { Segmented };

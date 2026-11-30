// src/palette/palette.ts
var neutralPalette = {
	source: "neutral",
	key: {
		l: .5,
		c: 0,
		h: 250
	},
	swatches: [{
		color: {
			l: .5,
			c: 0,
			h: 250
		},
		weight: 1,
		at: {
			x: .5,
			y: .5
		}
	}],
	meanL: .5,
	colourless: true
};
var oklchCss = ({ l, c, h }, alpha = 1) => alpha === 1 ? `oklch(${l} ${c} ${h})` : `oklch(${l} ${c} ${h} / ${alpha})`;
export { neutralPalette, oklchCss };

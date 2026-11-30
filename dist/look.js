// src/look.ts
var themes = ["dark", "light"];
var neutralLight = {
	dark: {
		wash: {
			l: .93,
			c: 0,
			h: 250
		},
		rim: {
			l: .97,
			c: 0,
			h: 250
		},
		hot: {
			l: 1,
			c: 0,
			h: 250
		}
	},
	light: {
		wash: {
			l: .66,
			c: .1,
			h: 258
		},
		rim: {
			l: .58,
			c: .13,
			h: 258
		},
		hot: {
			l: .5,
			c: .15,
			h: 258
		}
	}
};
var clampC = (c, lo, hi) => Math.min(hi, Math.max(lo, c));
function lightColour(source, theme) {
	const key = "key" in source ? source.colourless ? null : source.key : source;
	if (!key || key.c < .02) return neutralLight[theme];
	const h = key.h;
	if (theme === "dark") {
		const c = clampC(key.c, .05, .11);
		return {
			wash: {
				l: .86,
				c,
				h
			},
			rim: {
				l: .9,
				c: c * .75,
				h
			},
			hot: {
				l: .98,
				c: c * .25,
				h
			}
		};
	}
	const c = clampC(key.c, .07, .14);
	return {
		wash: {
			l: .68,
			c,
			h
		},
		rim: {
			l: .6,
			c: c * 1.1,
			h
		},
		hot: {
			l: .52,
			c: c * 1.15,
			h
		}
	};
}
export { lightColour, themes };

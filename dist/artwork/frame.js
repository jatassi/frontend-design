import { lchToSrgb } from "../palette/oklab.js";
// src/artwork/frame.ts
var X = (f, x) => (x - f.left) * f.h;
var Y = (f, y) => y * f.h;
var S = (f, s) => s * f.h;
function rgba(c, alpha = 1) {
	const [r, g, b] = lchToSrgb(c);
	return `rgba(${r.toFixed(2)}, ${g.toFixed(2)}, ${b.toFixed(2)}, ${Math.max(0, Math.min(1, alpha)).toFixed(4)})`;
}
var lerp = (a, b, t) => a + (b - a) * t;
var between = (rng, a, b) => a + (b - a) * rng();
function falloff(g, color, strength, sharpness = 4.5) {
	const end = Math.exp(-sharpness);
	for (let i = 0; i <= 12; i++) {
		const t = i / 12;
		const a = (Math.exp(-sharpness * t) - end) / (1 - end);
		g.addColorStop(t, rgba(color, strength * a));
	}
}
function glow(f, x, y, r, color, strength, squash = 1, mode = "screen") {
	const { ctx } = f;
	const R = S(f, r);
	if (R < .5 || strength <= 0) return;
	ctx.save();
	ctx.globalCompositeOperation = mode;
	ctx.translate(X(f, x), Y(f, y));
	ctx.scale(1, squash);
	const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
	falloff(g, color, strength);
	ctx.fillStyle = g;
	ctx.fillRect(-R, -R, R * 2, R * 2);
	ctx.restore();
}
function disc(f, x, y, r, fill) {
	const { ctx } = f;
	ctx.beginPath();
	ctx.arc(X(f, x), Y(f, y), Math.max(.3, S(f, r)), 0, Math.PI * 2);
	ctx.fillStyle = fill;
	ctx.fill();
}
function vertical(f, top, bottom, stops) {
	const g = f.ctx.createLinearGradient(0, Y(f, top), 0, Y(f, bottom));
	for (const [at, c, a] of stops) g.addColorStop(Math.max(0, Math.min(1, at)), rgba(c, a ?? 1));
	return g;
}
export { S, X, Y, between, disc, glow, lerp, rgba, vertical };

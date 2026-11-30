// src/artwork/noise.ts
function mulberry32(seed) {
	let s = seed | 0;
	return () => {
		s = s + 0x6d2b79f5 | 0;
		let t = Math.imul(s ^ s >>> 15, 1 | s);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function hash2(x, y, seed) {
	let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 0x85ebca77);
	h = Math.imul(h ^ h >>> 13, 0x4bf19f61);
	return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
var fade = (t) => t * t * (3 - 2 * t);
function noise1(x, seed) {
	const i = Math.floor(x);
	const f = x - i;
	const a = hash2(i, 0, seed);
	return a + (hash2(i + 1, 0, seed) - a) * fade(f);
}
function fbm1(x, seed, octaves = 5, roughness = .5) {
	let sum = 0;
	let amp = 1;
	let norm = 0;
	let f = 1;
	for (let o = 0; o < octaves; o++) {
		sum += noise1(x * f, seed + o * 101) * amp;
		norm += amp;
		amp *= roughness;
		f *= 2.03;
	}
	return sum / norm;
}
export { fbm1, hash2, mulberry32 };

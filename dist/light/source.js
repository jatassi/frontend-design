// src/light/source.ts
var timing = {
	aliveIn: .6,
	aliveOut: .35,
	sweep: 1.1,
	precious: 2.6,
	cut: .3,
	reduced: .3,
	reducedOut: .2,
	reducedHold: 1.6,
	glide: .5
};
var clamp01 = (x) => Math.min(1, Math.max(0, x));
var smooth = (a, b, x) => {
	const t = clamp01((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
var easeInOut = (u) => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
var easeOut = (u) => 1 - (1 - clamp01(u)) ** 3;
var rampAt = (r, t) => r.dur <= 0 ? r.to : r.from + (r.to - r.from) * smooth(0, 1, (t - r.at) / r.dur);
var rampDone = (r, t) => r.dur <= 0 || t >= r.at + r.dur;
var retarget = (r, to, t, full) => {
	const from = rampAt(r, t);
	return {
		from,
		to,
		at: t,
		dur: full * Math.abs(to - from)
	};
};
function begin(kind, t, reduced) {
	if (kind === "precious") return {
		kind,
		reduced,
		start: t,
		cut: null
	};
	return {
		kind,
		reduced,
		start: t,
		level: {
			from: 0,
			to: 1,
			at: t,
			dur: reduced ? timing.reduced : timing.aliveIn
		}
	};
}
function release(run, t) {
	if (run.kind === "precious") return run.cut ? run : {
		...run,
		cut: {
			from: 1,
			to: 0,
			at: t,
			dur: run.reduced ? timing.reducedOut : timing.cut
		}
	};
	if (run.level.to === 0) return run;
	return {
		...run,
		level: retarget(run.level, 0, t, run.reduced ? timing.reducedOut : timing.aliveOut)
	};
}
function resume(run, t) {
	if (run.level.to === 1) return run;
	return {
		...run,
		level: retarget(run.level, 1, t, run.reduced ? timing.reduced : timing.aliveIn)
	};
}
var lit = (run) => run.kind === "alive" ? run.level.to === 1 : run.cut === null;
function perimeter(b, radius) {
	const r = Math.min(radius, b.width / 2, b.height / 2);
	return 2 * (b.width - 2 * r) + 2 * (b.height - 2 * r) + 2 * Math.PI * r;
}
function rimPoint(b, radius, s) {
	const r = Math.min(radius, b.width / 2, b.height / 2);
	const right = b.left + b.width;
	const bottom = b.top + b.height;
	const sw = b.width - 2 * r;
	const sh = b.height - 2 * r;
	const arc = Math.PI * r / 2;
	let d = (s % 1 + 1) % 1 * (2 * sw + 2 * sh + 4 * arc);
	const corner = (cx, cy, a0) => {
		const a = a0 + (r > 0 ? d / r : 0);
		return {
			x: cx + r * Math.cos(a),
			y: cy + r * Math.sin(a)
		};
	};
	if (d < sw) return {
		x: b.left + r + d,
		y: b.top
	};
	d -= sw;
	if (d < arc) return corner(right - r, b.top + r, -Math.PI / 2);
	d -= arc;
	if (d < sh) return {
		x: right,
		y: b.top + r + d
	};
	d -= sh;
	if (d < arc) return corner(right - r, bottom - r, 0);
	d -= arc;
	if (d < sw) return {
		x: right - r - d,
		y: bottom
	};
	d -= sw;
	if (d < arc) return corner(b.left + r, bottom - r, Math.PI / 2);
	d -= arc;
	if (d < sh) return {
		x: b.left,
		y: bottom - r - d
	};
	d -= sh;
	return corner(b.left + r, b.top + r, Math.PI);
}
function topRight(b, radius) {
	const r = Math.min(radius, b.width / 2, b.height / 2);
	return (b.width - 2 * r + Math.PI * r / 4) / perimeter(b, radius);
}
function edgeAt(host, radius, f, y) {
	if (!f.top) return {
		x: host.left,
		y
	};
	const k = Math.min(1, Math.max(0, (y - host.top) / host.height));
	return {
		x: host.left + radius + (host.width - 2 * radius) * k,
		y: host.top
	};
}
function alive(p, u, level, reduced) {
	const { host, radius, scale } = p;
	const at = (s, i, r, reach) => ({
		...rimPoint(host, radius, s),
		i: i * level,
		r: r * scale,
		reach: reach * scale
	});
	if (reduced) return [
		...p.follow ? [{
			...edgeAt(host, radius, p.follow, p.follow.y),
			i: .55 * level,
			r: 80 * scale,
			reach: 170 * scale
		}] : [at(.05, .5, 90, 170)],
		at(.13, .32, 70, 150),
		at(.6, .26, 120, 170)
	];
	const L = perimeter(host, radius) / scale;
	const breath = .84 + .16 * (.6 * Math.sin(1.05 * u) + .4 * Math.sin(1.71 * u + 1));
	if (p.follow) {
		const f = p.follow;
		const trail = Math.min(host.top + host.height - radius, Math.max(host.top + radius, f.y - (60 + 30 * Math.sin(.7 * u)) * scale));
		const out = [{
			...edgeAt(host, radius, f, f.y),
			i: .62 * breath * level,
			r: 70 * scale,
			reach: 170 * scale
		}, {
			...edgeAt(host, radius, f, trail),
			i: .22 * breath * level,
			r: 90 * scale,
			reach: 150 * scale
		}];
		if (f.row) {
			const flash = .8 * Math.exp(-f.landed / .4) * (1 - Math.exp(-f.landed / .05));
			if (flash > .01) out.push({
				x: f.row.x,
				y: f.row.y,
				i: flash * level,
				r: 40 * scale,
				reach: 120 * scale
			});
		}
		return out;
	}
	const walk = 16 * u / L;
	return [
		at(.04 + walk + 60 * Math.sin(.41 * u) / L, breath * (.44 + .1 * Math.sin(1.27 * u + 2 * Math.sin(.31 * u))), 70, 180),
		at(.47 + walk + 50 * Math.sin(.29 * u + 1.1) / L, breath * (.36 + .12 * Math.sin(.93 * u + .4)), 80, 180),
		at(.74 + walk + 40 * Math.sin(.23 * u + 2.3) / L, breath * .2, 140, 200)
	];
}
function precious(p, u, gain, reduced) {
	const { host, radius, scale } = p;
	const s0 = topRight(host, radius);
	const meet = s0 + .5;
	const at = (s, i, r, reach) => ({
		...rimPoint(host, radius, s),
		i: i * gain,
		r: r * scale,
		reach: reach * scale
	});
	if (reduced) return {
		emitters: [
			at(meet - .045, .34, 80, 170),
			at(meet, .55, 90, 170),
			at(meet + .03, .3, 70, 160)
		],
		wave: {
			...rimPoint(host, radius, meet),
			at: 90 * scale,
			width: 150 * scale,
			i: .42 * gain
		}
	};
	const emitters = [];
	const env = smooth(0, .12, u) * (1 - smooth(timing.sweep - .15, timing.sweep + .25, u));
	for (let k = 0; k < 7; k++) {
		const tk = u - k * .024;
		if (tk < 0) break;
		const head = .5 * easeInOut(clamp01(tk / timing.sweep));
		const fall = (1 - k / 7) ** 1.6;
		if (env * fall < .004) continue;
		emitters.push(at(s0 + head, 1.1 * env * fall, 34 + 6 * k, 160));
		if (k < 3) emitters.push(at(s0 - head, .3 * env * fall, 30 + 5 * k, 140));
	}
	const tf = u - timing.sweep;
	let wave = null;
	if (tf > 0) {
		const flash = (1 - Math.exp(-tf / .06)) * Math.exp(-tf / .42);
		emitters.push(at(meet, .95 * flash, 64, 170));
		emitters.push(at(meet + .035, .35 * flash, 80, 150));
		emitters.push(at(meet - .035, .35 * flash, 80, 150));
		wave = {
			...rimPoint(host, radius, meet),
			at: tf * 520 * scale,
			width: 120 * scale,
			i: 1.05 * gain * Math.exp(-tf * 1.2) * smooth(0, .08, tf)
		};
	}
	return {
		emitters,
		wave
	};
}
var reducedEnd = timing.reduced + timing.reducedHold + timing.reducedOut;
function preciousGain(run, u, t) {
	const cut = run.cut ? rampAt(run.cut, t) : 1;
	if (!run.reduced) return cut * (1 - smooth(timing.precious - .35, timing.precious, u));
	return smooth(0, timing.reduced, u) * (1 - smooth(timing.reduced + timing.reducedHold, reducedEnd, u)) * cut;
}
function sample(run, p, t) {
	const u = t - run.start;
	if (run.kind === "alive") {
		if (run.level.to === 0 && rampDone(run.level, t)) return null;
		const level = rampAt(run.level, t);
		const settled = rampDone(run.level, t);
		return {
			frame: {
				emitters: alive(p, u, level, run.reduced),
				wave: null
			},
			still: run.reduced && settled ? 1e400 : 0
		};
	}
	if (u >= (run.reduced ? reducedEnd : timing.precious) || run.cut && rampDone(run.cut, t)) return null;
	const gain = preciousGain(run, u, t);
	const holding = run.reduced && !run.cut && u >= timing.reduced && u < timing.reduced + timing.reducedHold;
	return {
		frame: precious(p, u, gain, run.reduced),
		still: holding ? timing.reduced + timing.reducedHold - u : 0
	};
}
export { begin, easeOut, lit, perimeter, release, resume, rimPoint, sample, timing };

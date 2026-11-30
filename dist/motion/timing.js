import { getEnv } from "../stage/env.js";
// src/motion/timing.ts
var ease = "cubic-bezier(.23, 1, .32, 1)";
var ms = {
	out: 110,
	label: 160,
	state: 220,
	big: 350,
	stagger: 30
};
var reducedMotion = () => getEnv().reduceMotion;
var ripple = [
	0,
	30,
	55,
	75,
	90,
	100
];
function rippleDelay(index) {
	return ripple[Math.min(index, ripple.length - 1)] ?? 0;
}
function settleIn(el, delay = 0) {
	const reduce = reducedMotion();
	return el.animate(reduce ? [{ opacity: 0 }, { opacity: 1 }] : [{
		opacity: 0,
		filter: "blur(2px)"
	}, {
		opacity: 1,
		filter: "blur(0px)"
	}], {
		duration: reduce ? ms.label : ms.state,
		delay,
		easing: "ease",
		fill: "backwards"
	});
}
export { ease, ms, reducedMotion, rippleDelay, settleIn };

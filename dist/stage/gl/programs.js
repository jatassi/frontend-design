import { fullscreenVertex } from "./glsl/common.js";
// src/stage/gl/programs.ts
function compile(gl, type, source) {
	const shader = gl.createShader(type);
	if (!shader) throw new Error("The GL context could not create a shader.");
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`Shader did not compile: ${gl.getShaderInfoLog(shader) ?? "no log"}`);
	return shader;
}
function createProgramCache(gl) {
	const cache = /* @__PURE__ */ new Map();
	return { get(fragment) {
		const hit = cache.get(fragment);
		if (hit) return hit;
		const program = gl.createProgram();
		const vs = compile(gl, gl.VERTEX_SHADER, fullscreenVertex);
		const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
		gl.attachShader(program, vs);
		gl.attachShader(program, fs);
		gl.linkProgram(program);
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`Program did not link: ${gl.getProgramInfoLog(program) ?? "no log"}`);
		const locations = /* @__PURE__ */ new Map();
		const entry = {
			program,
			uniform(name) {
				if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
				return locations.get(name) ?? null;
			}
		};
		cache.set(fragment, entry);
		return entry;
	} };
}
export { createProgramCache };

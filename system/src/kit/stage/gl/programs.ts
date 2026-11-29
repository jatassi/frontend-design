import { fullscreenVertex } from "./glsl/common";

export interface Program {
  program: WebGLProgram;
  uniform(name: string): WebGLUniformLocation | null;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("The GL context could not create a shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
    throw new Error(`Shader did not compile: ${gl.getShaderInfoLog(shader) ?? "no log"}`);
  return shader;
}

export interface ProgramCache {
  get(fragment: string, vertex?: string): Program;
}

export function createProgramCache(gl: WebGL2RenderingContext): ProgramCache {
  const cache = new Map<string, Program>();
  return {
    get(fragment, vertex = fullscreenVertex) {
      const key = `${vertex}\n//--\n${fragment}`;
      const hit = cache.get(key);
      if (hit) return hit;
      const program = gl.createProgram();
      const vs = compile(gl, gl.VERTEX_SHADER, vertex);
      const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error(`Program did not link: ${gl.getProgramInfoLog(program) ?? "no log"}`);
      const locations = new Map<string, WebGLUniformLocation | null>();
      const entry: Program = {
        program,
        uniform(name) {
          if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
          return locations.get(name) ?? null;
        },
      };
      cache.set(key, entry);
      return entry;
    },
  };
}

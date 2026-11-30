export declare const fullscreenVertex = "#version 300 es\nprecision highp float;\nprecision highp int;\n\nout vec2 vUv;\nvoid main() {\n  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);\n  vUv = p * .5 + .5;\n  gl_Position = vec4(p, 0., 1.);\n}\n";
export declare const prelude: (floatTargets: boolean) => string;

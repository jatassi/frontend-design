export interface Program {
    program: WebGLProgram;
    uniform(name: string): WebGLUniformLocation | null;
}
export interface ProgramCache {
    get(fragment: string): Program;
}
export declare function createProgramCache(gl: WebGL2RenderingContext): ProgramCache;

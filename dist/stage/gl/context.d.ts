export interface GlContext {
    gl: WebGL2RenderingContext;
    floatTargets: boolean;
}
export declare function createContext(canvas: HTMLCanvasElement): GlContext | null;
export interface Target {
    fb: WebGLFramebuffer;
    tex: WebGLTexture;
    w: number;
    h: number;
}
export declare function createTexture(gl: WebGL2RenderingContext): WebGLTexture;
export declare function createTarget({ gl, floatTargets }: GlContext, w: number, h: number): Target;
export declare function deleteTarget(gl: WebGL2RenderingContext, t: Target): void;

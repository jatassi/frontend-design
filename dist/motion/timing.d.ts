export declare const ease = "cubic-bezier(.23, 1, .32, 1)";
export declare const ms: {
    readonly out: 110;
    readonly label: 160;
    readonly state: 220;
    readonly big: 350;
    readonly stagger: 30;
};
export declare const reducedMotion: () => boolean;
export declare function rippleDelay(index: number): number;
export declare function settleIn(el: Element, delay?: number): Animation;

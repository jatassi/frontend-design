export interface Present<T> {
    item: T;
    leaving: boolean;
}
export declare function usePresence<T>(items: readonly T[], keyOf: (item: T) => string): [readonly Present<T>[], (key: string) => void];

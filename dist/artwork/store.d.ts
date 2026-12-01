import { type ArtSize } from "./paint";
import { type ArtKind, type ArtRecipe, type ArtworkId } from "./types";
export declare function registerArtwork(id: ArtworkId, recipe: ArtRecipe): void;
export declare function trackImage(image: HTMLImageElement): void;
export declare function artwork(id: ArtworkId, kind: ArtKind, size?: ArtSize): Promise<ImageBitmap>;
export declare const peekArtwork: (id: ArtworkId, kind: ArtKind, size?: ArtSize) => ImageBitmap | undefined;
export declare const peekAnyArtwork: (name: string, kind: ArtKind) => ImageBitmap | undefined;
export declare function titleCardArtwork(title: string, size?: ArtSize): Promise<ImageBitmap>;
export declare function artworkSettled(): Promise<void>;

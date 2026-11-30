// src/artwork/types.ts
var artworkId = (id) => id;
var imagePrefix = "image:";
var imageArtwork = (src) => artworkId(`${imagePrefix}${src}`);
var imageSource = (id) => id.startsWith(imagePrefix) ? id.slice(6) : null;
export { artworkId, imageArtwork, imageSource };

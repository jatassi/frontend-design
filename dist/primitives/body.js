// src/primitives/body.ts
var pageBody = () => typeof document === "undefined" ? null : document.body;
export { pageBody };

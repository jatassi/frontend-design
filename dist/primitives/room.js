// src/primitives/room.ts
if (typeof CSS !== "undefined" && "registerProperty" in CSS) for (const name of ["--available-height", "--available-width"]) try {
	CSS.registerProperty({
		name,
		syntax: "*",
		inherits: true
	});
} catch {}

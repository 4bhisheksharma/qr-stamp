import { createCanvas, Path2D } from '@napi-rs/canvas'

// The core only needs a canvas and its paths, so tests supply native ones.
Object.assign(globalThis, { document: { createElement: () => createCanvas(1, 1) }, Path2D })

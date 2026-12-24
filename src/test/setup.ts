import { createCanvas } from '@napi-rs/canvas'

// The core only needs document.createElement('canvas'), so tests supply a native canvas for it.
Object.assign(globalThis, { document: { createElement: () => createCanvas(1, 1) } })

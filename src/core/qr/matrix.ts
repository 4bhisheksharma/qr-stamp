import qrcode from 'qrcode-generator'
import type { Detail } from '../../config/settings'

/** What a module is for, which decides how freely it may be restyled. */
export const ModuleRole = {
  /** Carries data: may shrink and take any dot shape. */
  Data: 0,
  /** Timing, format and version bits: always drawn close to full size. */
  Structural: 1,
  /** Inside a finder or alignment marker: drawn as one solid shape, not as dots. */
  Marker: 2,
} as const
export type ModuleRole = (typeof ModuleRole)[keyof typeof ModuleRole]

export interface ModulePosition {
  row: number
  col: number
}

export interface QrMatrix {
  size: number
  version: number
  dark: Uint8Array
  roles: Uint8Array
  /** Top-left module of each 7x7 finder. */
  finders: ModulePosition[]
  /** Centre module of each 5x5 alignment marker. */
  alignments: ModulePosition[]
}

const MAX_VERSION = 40
const MIN_VERSION: Record<Detail, number> = { coarse: 3, standard: 6, fine: 9 }

qrcode.stringToBytes = (text) => Array.from(new TextEncoder().encode(text))

/** Row and column coordinates that alignment markers sit on, per the QR specification. */
function alignmentCoordinates(version: number): number[] {
  if (version === 1) return []
  const size = version * 4 + 17
  const count = Math.floor(version / 7) + 2
  const step = version === 32 ? 26 : Math.ceil((size - 13) / (count * 2 - 2)) * 2
  const fromEnd = Array.from({ length: count - 1 }, (_, i) => size - 7 - i * step)
  return [6, ...fromEnd.reverse()]
}

function findAlignments(version: number): ModulePosition[] {
  const size = version * 4 + 17
  const coordinates = alignmentCoordinates(version)
  return coordinates
    .flatMap((row) => coordinates.map((col) => ({ row, col })))
    .filter(({ row, col }) => {
      const top = row === 6
      const left = col === 6
      const bottom = row === size - 7
      const right = col === size - 7
      return !((top && left) || (top && right) || (bottom && left))
    })
}

function assignRoles(
  size: number,
  version: number,
  finders: ModulePosition[],
  alignments: ModulePosition[],
) {
  const roles = new Uint8Array(size * size)
  const mark = (row: number, col: number, role: ModuleRole) => {
    if (row < 0 || col < 0 || row >= size || col >= size) return
    const index = row * size + col
    roles[index] = Math.max(roles[index], role)
  }
  const markBlock = (
    top: number,
    left: number,
    height: number,
    width: number,
    role: ModuleRole,
  ) => {
    for (let row = top; row < top + height; row++)
      for (let col = left; col < left + width; col++) mark(row, col, role)
  }

  // Timing lines, then format bits beside the finders, then version bits.
  markBlock(6, 0, 1, size, ModuleRole.Structural)
  markBlock(0, 6, size, 1, ModuleRole.Structural)
  markBlock(8, 0, 1, 9, ModuleRole.Structural)
  markBlock(0, 8, 9, 1, ModuleRole.Structural)
  markBlock(8, size - 8, 1, 8, ModuleRole.Structural)
  markBlock(size - 8, 8, 8, 1, ModuleRole.Structural)
  if (version >= 7) {
    markBlock(0, size - 11, 6, 3, ModuleRole.Structural)
    markBlock(size - 11, 0, 3, 6, ModuleRole.Structural)
  }

  // Finders include their one-module light separator.
  for (const { row, col } of finders) markBlock(row - 1, col - 1, 9, 9, ModuleRole.Marker)
  for (const { row, col } of alignments) markBlock(row - 2, col - 2, 5, 5, ModuleRole.Marker)
  return roles
}

function encode(text: string, minVersion: number) {
  for (let version = minVersion; version <= MAX_VERSION; version++) {
    try {
      const code = qrcode(version as Parameters<typeof qrcode>[0], 'H')
      code.addData(text)
      code.make()
      return { code, version }
    } catch {
      // Too much text for this version: try the next size up.
    }
  }
  return null
}

/** Encodes text at the highest error correction. Returns null when it cannot fit in any QR code. */
export function createQrMatrix(text: string, detail: Detail): QrMatrix | null {
  const encoded = encode(text, MIN_VERSION[detail])
  if (!encoded) return null

  const { code, version } = encoded
  const size = code.getModuleCount()
  const dark = new Uint8Array(size * size)
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) dark[row * size + col] = code.isDark(row, col) ? 1 : 0

  const finders = [
    { row: 0, col: 0 },
    { row: 0, col: size - 7 },
    { row: size - 7, col: 0 },
  ]
  const alignments = findAlignments(version)
  return {
    size,
    version,
    dark,
    roles: assignRoles(size, version, finders, alignments),
    finders,
    alignments,
  }
}

import type { Kit } from './lab-kit'

// Continuous strokes on a 4 x 6 grid, extruded just above the panel.
const strokes: Record<string, string> = {
  A: '060110304146 0343', B: '06003041423303 3344453606', C: '401001051646',
  D: '06003041453606', E: '40000646 0333', F: '400006 0333',
  G: '401001051636454323', H: '0006 4046 0343', I: '0040 2026 0646',
  J: '4045361605', K: '0006 400346', L: '000646', M: '0600234046',
  N: '06004640', O: '100105163645413010', P: '06003041423303',
  Q: '100105163645413010 2446', R: '06003041423303 2346', S: '40100102133344453606',
  T: '0040 2026', U: '000516364540', V: '002640', W: '0006234640',
  X: '0046 4006', Y: '002340 2326', Z: '00400646',
  0: '100105163645413010 0541', 1: '112026 0646', 2: '01103041420646',
  3: '003041423313 3344453606', 4: '000343 4046', 5: '4000033344453606',
  6: '40100105163645443303', 7: '004016', 8: '100102133342413010 1304051636454433',
  9: '43130201103041453606', '-': '1333', ' ': '',
}

export function lettering(k: Kit, label: string, x: number, y: number, z: number, height: number, color: string) {
  const scale = height / 6
  for (const [i, char] of [...label].entries()) {
    const glyph = strokes[char] ?? strokes[char.toUpperCase()] ?? ''
    if (!glyph) continue
    for (const line of glyph.split(' ')) {
      for (let j = 0; j + 3 < line.length; j += 2) {
        const [u, v, a, b] = line.slice(j, j + 4).split('').map(Number)
        const cx = x + (6 * i - 3 * label.length + 1 + (u + a) / 2) * scale
        const cy = y + (3 - (v + b) / 2) * scale
        k.box(cx, cy, z, (Math.hypot(a - u, b - v) + 0.66) * scale, 0.95 * scale, scale * 0.32,
          color, 0, Math.atan2(v - b, a - u))
      }
    }
  }
}

import { texture, type Workshop } from './workshop'
import { chairs, diningTable, furnishings } from './house-plan'

// Indirect floor shadows are baked once, so they also appear in portal views.
export function floorShadows({ decal }: Workshop) {
  const map = texture(1536, 1536, (c) => {
    c.scale(1536 / 14.1, 1536 / 14)
    c.translate(-3.4, 15.6)
    function shade(x: number, z: number, w: number, d: number, alpha: number) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#35192d')
      g.addColorStop(0.54, '#381a2bc4')
      g.addColorStop(1, '#381a2b00')
      c.globalAlpha = alpha
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    for (const [x, , z, w, , d, kind] of furnishings) {
      if (kind === 'tv' || kind === 'coffee') continue
      shade(x, z, 0.68 * w + 0.12, 0.68 * d + 0.12, 0.32)
    }
    shade(17.31, -2.046, 0.344, 0.27, 0.42)
    for (const [x, z] of chairs) shade(x, z, 0.42, 0.39, 0.26)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        shade(
          diningTable[0] + a * (diningTable[3] / 2 - 0.058),
          diningTable[2] + b * (diningTable[5] / 2 - 0.058),
          0.17,
          0.15,
          0.55,
        )
        for (const [x, z] of chairs) shade(x + a * 0.203, z + b * 0.203, 0.102, 0.1, 0.44)
      }
  })
  decal(10.45, 0.011, -8.6, 14.1, 14, 0, map, true)
}

export function rug(shop: Workshop, x: number, z: number, w: number, d: number, runner: boolean) {
  const edge = runner ? '#1f4f59' : '#232730'
  shop.box(x, 0.017, z, w, 0.012, d, edge, 0, 0, false)
  const map = texture(512, 1024, (c) => {
    if (runner) {
      c.fillStyle = '#276470'
      c.fillRect(0, 0, 512, 1024)
      c.strokeStyle = '#ffd60a'
      c.lineWidth = 20
      c.strokeRect(28, 28, 456, 968)
      c.strokeStyle = '#e06b43'
      c.lineWidth = 6
      c.strokeRect(50, 50, 412, 924)
      for (let y = 110; y < 940; y += 118) {
        c.fillStyle = '#e8dfc8'
        c.beginPath()
        c.moveTo(256, y - 42)
        c.lineTo(356, y)
        c.lineTo(256, y + 42)
        c.lineTo(156, y)
        c.closePath()
        c.fill()
        c.fillStyle = '#ff9e3d'
        c.beginPath()
        c.moveTo(256, y - 20)
        c.lineTo(304, y)
        c.lineTo(256, y + 20)
        c.lineTo(208, y)
        c.closePath()
        c.fill()
      }
    } else {
      // Bright modern geometric living-room rug with warm cream, turquoise, cyber-yellow & terracotta.
      c.fillStyle = '#dfd7c6'
      c.fillRect(0, 0, 512, 1024)
      c.strokeStyle = '#232730'
      c.lineWidth = 18
      c.strokeRect(18, 18, 476, 988)
      c.strokeStyle = '#00b8a9'
      c.lineWidth = 8
      c.strokeRect(38, 38, 436, 948)
      // Bold geometric color blocks & diamonds.
      for (let i = 0; i < 4; i++) {
        const cy = 152 + i * 240
        c.fillStyle = i % 2 === 0 ? '#00a896' : '#f2c12e'
        c.beginPath()
        c.moveTo(256, cy - 88)
        c.lineTo(408, cy)
        c.lineTo(256, cy + 88)
        c.lineTo(104, cy)
        c.closePath()
        c.fill()
        c.fillStyle = i % 2 === 0 ? '#d9623b' : '#232730'
        c.beginPath()
        c.moveTo(256, cy - 42)
        c.lineTo(328, cy)
        c.lineTo(256, cy + 42)
        c.lineTo(184, cy)
        c.closePath()
        c.fill()
      }
      // Coffee table contact shadow.
      const shade = (sx: number, sy: number, sw: number, sh: number) => {
        c.save()
        c.translate(sx, sy)
        c.scale(sw, sh)
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        g.addColorStop(0, '#181a2499')
        g.addColorStop(1, '#181a2400')
        c.fillStyle = g
        c.fillRect(-1, -1, 2, 2)
        c.restore()
      }
      shade(250, 523, 147, 396)
      for (const a of [-1, 1]) for (const b of [-1, 1]) shade(250 + a * 60, 523 + b * 255, 32, 45)
    }
  })
  const across = runner && w > d
  const face = shop.decal(x, 0.024, z, (across ? d : w) - 0.018, (across ? w : d) - 0.018, 0, map, true)
  if (across) face.rotateZ(Math.PI / 2)
  if (runner) for (const s of [-1, 1]) for (let i = 0; i < 48; i++) {
    const length = 0.063 + 0.01 * Math.sin(i * 2.4)
    const offset = ((i + 0.5) / 48 - 0.5) * (across ? d : w)
    const end = s * ((across ? w : d) + length) / 2
    shop.box(x + (across ? end : offset), 0.016, z + (across ? offset : end),
      across ? length : 0.022, 0.008, across ? 0.022 : length, i % 4 ? '#dfd7c6' : '#ffd60a', 0, 0, false)
  }
}

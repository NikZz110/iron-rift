import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { texture, type Workshop } from './workshop'
import { bench, closets, desks, deskChair, hallEnd, mortyStand, nightstands } from './upstairs-plan'
import { makeBed } from './bedding'
import { painting } from './gallery'
import { suiteDetails } from './suite-details'

const oak = '#a46c3e',
  cocoa = '#633f28',
  brass = '#ffd60a',
  cream = '#d8dce4',
  charcoal = '#232730'
const tau = 2 * Math.PI

function shade(shop: Workshop, x: number, y: number, z: number, r: number, h: number, red = false) {
  const vertices: number[] = [],
    indices: number[] = []
  const n = 48
  for (let j = 0; j <= 4; j++)
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        t = j / 4
      const radius = r * ((red ? 0.36 + 0.64 * (1 - t) ** 1.68 : 1 - 0.49 * t) + (i % 2 ? 0.034 : -0.034))
      vertices.push(radius * Math.cos(a), t * h, radius * Math.sin(a))
      const b = j * n + i,
        c = j * n + ((i + 1) % n)
      if (j < 4) indices.push(b, b + n, c, c, b + n, c + n)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const silk = texture(4, 128, c => {
    const gradient = c.createLinearGradient(0, 0, 0, 128)
    gradient.addColorStop(0, red ? '#9d1539' : '#f5b667')
    gradient.addColorStop(0.54, red ? '#fa5743' : '#fff3bb')
    gradient.addColorStop(1, red ? '#c7193c' : '#ffcc83')
    c.fillStyle = gradient
    c.fillRect(0, 0, 4, 128)
  })
  const uv = []
  for (let i = 0; i < vertices.length; i += 3) uv.push(0.5, vertices[i + 1] / h)
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const shade = shop.textured(geo.translate(x, y, z), silk)
  shade.material.emissiveMap = silk
  shade.material.emissive.set(red ? '#ff9c65' : '#ffbd62')
  for (const [dy, rad] of [
    [0, r],
    [h, r * (red ? 0.36 : 0.51)],
  ])
    shop.cylinder(x, y + dy, z, rad + 0.004, 0.016, red ? '#641231' : '#b18c5a')
  shop.oval(x, y - 0.004, z, r * 0.95, 0.014, r * 0.95, red ? '#ffb34e' : '#fff2bd')
}

function bedside(shop: Workshop) {
  const { box, oval, cylinder, part, wire } = shop
  // Warm timber acoustic slats behind AnatoliK's petrol-blue headboard & cyber-yellow accent strip.
  for (let i = 0; i < 9; i++)
    box(25.92, 1.48, -6.12 + i * 0.275, 0.032, 2.15, 0.12, i % 2 ? '#a46c3e' : '#85532f')
  shop.light(25.9, 2.58, -5.02, 0.03, 0.035, 2.35, '#ffd60a')
  for (const [x, , z, w, , d] of nightstands) {
    box(x, 0.305, z, w - 0.051, 0.569, d - 0.041, '#784c2e')
    box(x, 0.59, z, w, 0.071, d, '#a46c3e')
    box(x, 0.632, z, w + 0.017, 0.024, d + 0.024, '#2b3240')
    for (const y of [0.179, 0.432]) {
      box(x - 0.288, y, z, 0.049, 0.237, d - 0.081, '#8c5a37')
      box(x - 0.316, y, z, 0.012, 0.194, d - 0.128, '#663f26', 0, 0, false)
      box(x - 0.323, y, z, 0.009, 0.176, d - 0.149, '#9e683e', 0, 0, false)
      box(x - 0.333, y + 0.092, z, 0.015, 0.013, 0.147, brass, 0, 0, false)
    }
    const profile = [
      [0, 0],
      [0.091, 0],
      [0.11, 0.021],
      [0.115, 0.095],
      [0.091, 0.182],
      [0.036, 0.271],
      [0.032, 0.349],
      [0, 0.349],
    ]
    part(
      new T.LatheGeometry(
        profile.map(([r, y]) => new T.Vector2(r, y)),
        28,
      ),
      '#242732',
      new T.Matrix4().setPosition(x, 0.649, z),
    )
    cylinder(x, 0.979, z, 0.041, 0.04, brass)
    shade(shop, x, 0.982, z, 0.208, 0.352)
    wire(
      [
        [x + 0.08, 0.654, z],
        [x + 0.174, 0.659, z + 0.034],
        [x + 0.335, 0.633, z],
        [x + 0.345, 0.081, z - 0.05],
      ],
      0.008,
      '#563c32',
    )
  }
  // Slim rolled rim, silvered oval and the two diagonal glints from the frames.
  const mirror = texture(384, 512, (c) => {
    c.translate(192, 256)
    for (const [r, color] of [
      [180, '#22242d'],
      [172, '#695138'],
      [156, '#2b2833'],
      [150, '#7c8599'],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(0, 0, r, r * 1.35, 0, 0, tau)
      c.fill()
    }
    c.clip()
    c.rotate(0.56)
    c.fillStyle = '#fffae774'
    for (const [u, w] of [
      [-71, 36],
      [-23, 13],
      [83, 5],
    ])
      c.fillRect(u, -280, w, 560)
    c.fillStyle = '#ffffffaa'
    c.fillRect(-45, -109, 6, 117)
  })
  oval(25.903, 1.956, -5.02, 0.034, 0.427, 0.309, cocoa)
  shop.decal(25.86, 1.956, -5.02, 0.672, 0.905, -Math.PI / 2, mirror)
  painting(shop, 25.906, 1.873, -3.921, 0.292, 0.386, -Math.PI / 2, 'motorfest', 'charcoal')
  painting(shop, 25.906, 1.752, -3.474, 0.292, 0.386, -Math.PI / 2, 'kistaSq', 'charcoal')
  painting(shop, 25.906, 1.91, -3.025, 0.292, 0.386, -Math.PI / 2, 'frogLive', 'charcoal')

  // Low dark leather bench with six domed sections and brass-capped feet.
  const [x, , z, w, , d] = bench
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const u = x + a * 0.173,
        v = z + b * 0.667
      cylinder(u, 0.138, v, 0.021, 0.235, oak, 0.041)
      oval(u, 0.046, v, 0.029, 0.03, 0.029, brass)
    }
  box(x, 0.243, z, w - 0.04, 0.052, d - 0.025, cocoa)
  part(new RoundedBoxGeometry(w, 0.179, d, 3, 0.046), '#24252e', new T.Matrix4().setPosition(x, 0.335, z))
  // Compress the corners and crown the centre of each upholstered panel.
  const pad = new RoundedBoxGeometry(0.224, 0.118, 0.503, 4, 0.058)
  const pos = pad.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / 0.112,
      v = pos.getZ(i) / 0.2515
    const radius = u * u + v * v
    pos.setY(i, pos.getY(i) + 0.016 - 0.024 * radius)
  }
  pad.computeVertexNormals()
  for (const a of [-1, 1])
    for (const b of [-1, 0, 1]) {
      const u = x + a * 0.111,
        v = z + b * 0.505
      part(pad, '#31323e', new T.Matrix4().setPosition(u, 0.437, v))
    }
  for (const b of [-1, 1]) oval(x, 0.438, z + b * 0.252, 0.018, 0.016, 0.018, '#1a1b22')
}

function storage(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  const frameDepth = 0.102, jamb = 0.078, panel = 0.064
  const opening = 2.163, rail = 0.094
  for (const [x, , z, width, , depth] of closets) {
    const face = z + depth / 2
    // Butt the sides against the back of the frame so only one finish covers each end.
    box(x, 1.35, z - depth / 2 + 0.033, width - 2 * panel, 2.7, 0.06, '#2b282d', 0, 0, false)
    for (const s of [-1, 1]) {
      box(x + s * (width - panel) / 2, 1.35, z - frameDepth / 4, panel, 2.7, depth - frameDepth / 2, '#43322c')
      box(x + s * (width - jamb) / 2, opening / 2, face, jamb, opening, frameDepth, oak)
    }
    const header = 2.7 - opening - rail
    box(x, 2.7 - header / 2, face - 0.015, width, header, 0.072, '#3b404c', 0, 0, false)
    box(x, opening + rail / 2, face, width, rail, frameDepth, oak)
    box(x, 0.038, face - 0.056, width - 2 * jamb, 0.042, 0.144, oak)
    box(x, 1.784, z - 0.049, width - 0.073, 0.04, depth - 0.22, oak)
    cylinder(x, 1.644, z, 0.018, width - 0.085, brass, 0.018, 'x')
    for (let i = 0; i < 4; i++) {
      const u = x + (i - 1.5) * 0.449
      box(u, 1.943, z + 0.105, 0.37, 0.276, 0.591, i ? '#2f323e' : '#4a2632')
      box(u, 2.066, z + 0.105, 0.382, 0.046, 0.599, i ? '#222530' : '#331922')
      box(u, 1.953, z + 0.406, 0.091, 0.042, 0.01, brass)
    }
    for (let i = 0; i < 7; i++) {
      const u = x - width * 0.343 + i * width * 0.107 - (x === closets[0][0] ? 0.047 : 0)
      wire(
        [
          [u, 1.609, z - 0.036],
          [u, 1.669, z],
          [u, 1.614, z + 0.036],
          [u, 1.53, z],
        ],
        0.008,
        brass,
      )
      wire(
        [
          [u, 1.433, z - 0.206],
          [u, 1.525, z],
          [u, 1.433, z + 0.206],
        ],
        0.014,
        oak,
      )
      const tint = ['#20222b', '#4d2331', '#283348', '#1b1d24', '#382a38', '#2e3440', '#442e2a'][i]
      const h = 0.68 + (i % 3) * 0.131
      shop.part(
        new RoundedBoxGeometry(0.113, h, 0.459, 2, 0.048),
        tint,
        new T.Matrix4().setPosition(u, 1.469 - h / 2, z),
      )
      box(u, 1.193, z + 0.217, 0.113, 0.529, 0.109, tint, 0, -0.16)
      if (x === closets[0][0] && i >= 4) {
        box(u, 0.949, z + 0.258, 0.134, 0.092, 0.127, tint, 0, -0.16)
        cylinder(u + 0.027, 0.949, z + 0.324, 0.012, 0.009, brass, 0.012, 'z')
      }
    }
    // Leave one half open so the rail and garments are visible.
    const open = x === closets[0][0]
    for (const side of [-1, 1]) {
      const px = x + (side === 1 && !open ? 1 : -1) * width * 0.226
      const pz = face - 0.102 + side * 0.036
      const w = width * 0.459
      box(px, 1.112, pz, w, 2.099, 0.054, '#382b27')
      for (const y of [0.582, 1.645]) {
        box(px, y, pz + 0.031, w - 0.096, 0.91, 0.014, '#2a201e', 0, 0, false)
        box(px, y, pz + 0.041, w - 0.124, 0.883, 0.014, '#44342f', 0, 0, false)
      }
      cylinder(
        px + (side === 1 && !open ? -1 : 1) * (w / 2 - 0.067),
        1.107,
        pz + 0.067,
        0.031,
        0.032,
        brass,
        0.031,
        'z',
      )
    }
  }
}

function workstation(shop: Workshop) {
  const { box, oval, cylinder, wire } = shop
  const [x, , z, w, , d] = desks.parents
  box(x, 0.775, z, w, 0.074, d, oak)
  box(x, 0.671, z, w - 0.078, 0.151, d - 0.042, cocoa)
  box(x - 0.559, 0.384, z, 0.41, 0.731, d - 0.062, '#3c2924')
  box(x - 0.559, 0.362, z - 0.315, 0.353, 0.579, 0.027, oak)
  box(x + 0.718, 0.385, z, 0.071, 0.743, d - 0.052, cocoa)
  wire(
    [
      [x - 0.454, 0.472, z - 0.333],
      [x - 0.454, 0.458, z - 0.371],
      [x - 0.454, 0.362, z - 0.371],
      [x - 0.454, 0.351, z - 0.333],
    ],
    0.013,
    brass,
  )
  // Studio monitor, stand, coiled lead and dark keyboard.
  box(x, 0.83, z + 0.122, 0.412, 0.035, 0.231, charcoal)
  box(x, 0.992, z + 0.137, 0.113, 0.324, 0.082, '#2d313d')
  box(x, 1.262, z + 0.119, 0.804, 0.529, 0.076, '#232630')
  box(x, 1.265, z + 0.074, 0.787, 0.516, 0.025, '#191c24')
  shop.decal(
    x,
    1.273,
    z + 0.059,
    0.738,
    0.452,
    Math.PI,
    texture(512, 320, (c) => {
      // AnatoliK's Portal Reactor Engineering Schematic & System Diagnostics.
      c.fillStyle = '#0d1620'
      c.fillRect(0, 0, 512, 320)
      c.strokeStyle = '#183847'
      c.lineWidth = 1
      for (let gx = 0; gx < 512; gx += 24) {
        c.beginPath()
        c.moveTo(gx, 0)
        c.lineTo(gx, 320)
        c.stroke()
      }
      for (let gy = 0; gy < 320; gy += 24) {
        c.beginPath()
        c.moveTo(0, gy)
        c.lineTo(512, gy)
        c.stroke()
      }
      c.fillStyle = '#142736'
      c.fillRect(10, 10, 492, 36)
      c.fillStyle = '#fcee09'
      c.font = 'bold 18px monospace'
      c.fillText('PORTAL REACTOR MK-IV · DIAG', 22, 34)
      c.fillStyle = '#00f5d4'
      c.fillText('BPS-01 OK', 392, 34)
      // Left: Reactor core concentric rings & vector axes.
      const rcx = 136, rcy = 178
      for (const [rad, col, lw] of [[78, '#00f5d4', 3], [56, '#fcee09', 2], [34, '#ff9e3d', 3], [14, '#ff2e97', 4]] as const) {
        c.strokeStyle = col
        c.lineWidth = lw
        c.beginPath()
        c.arc(rcx, rcy, rad, 0, Math.PI * 2)
        c.stroke()
      }
      c.strokeStyle = '#00f5d488'
      c.lineWidth = 1.5
      c.beginPath()
      c.moveTo(rcx - 94, rcy)
      c.lineTo(rcx + 94, rcy)
      c.moveTo(rcx, rcy - 94)
      c.lineTo(rcx, rcy + 94)
      c.stroke()
      // Right: Subsystem telemetry bars & harmonic phase curve.
      const metrics = [
        ['RIFT FLUX', 0.86, '#00f5d4'],
        ['COIL TEMP', 0.62, '#fcee09'],
        ['PHASE SYNC', 0.94, '#ff9e3d'],
        ['CAP CHARGE', 0.78, '#ff2e97'],
      ] as const
      metrics.forEach(([label, pct, col], i) => {
        const y = 68 + i * 38
        c.fillStyle = '#c8e4ef'
        c.font = 'bold 13px monospace'
        c.fillText(label, 252, y)
        c.fillStyle = '#172a38'
        c.fillRect(252, y + 7, 232, 14)
        c.fillStyle = col
        c.fillRect(252, y + 7, Math.round(232 * pct), 14)
      })
      // Oscilloscope harmonic trace at bottom right.
      c.strokeStyle = '#00f5d4'
      c.lineWidth = 2.5
      c.beginPath()
      for (let px = 252; px <= 484; px += 4) {
        const t = (px - 252) * 0.06
        const py = 264 + Math.sin(t) * 18 * Math.cos(t * 0.35)
        if (px === 252) c.moveTo(px, py)
        else c.lineTo(px, py)
      }
      c.stroke()
    }),
  )
  wire(
    [
      [x + 0.341, 1.154, z + 0.151],
      [x + 0.438, 0.896, z + 0.213],
      [x + 0.172, 0.821, z + 0.248],
    ],
    0.012,
    charcoal,
  )
  box(x, 0.832, z - 0.182, 0.473, 0.032, 0.151, '#232630')
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 4; j++)
      box(x + 0.034 * (i - 6), 0.851, z - 0.229 + j * 0.032, 0.028, 0.011, 0.026, '#3b4152', 0, 0, false)
  oval(x - 0.379, 0.837, z - 0.186, 0.047, 0.03, 0.073, '#2b2f3b')
  box(x - 0.59, 0.879, z + 0.139, 0.204, 0.132, 0.179, '#2b303c')
  for (let i = 0; i < 5; i++)
    box(
      x - 0.591,
      0.923 + 0.016 * i,
      z + 0.084 + i * 0.025,
      0.171,
      0.178,
      0.017,
      i % 2 ? '#4d2634' : '#353c4c',
      0.079 * i,
    )
  // Rolling chair with a central column and five casters.
  const [a, , b] = deskChair(desks.parents)
  cylinder(a, 0.292, b, 0.033, 0.382, '#746a5d')
  for (let i = 0; i < 5; i++) {
    const dx = Math.cos((i * tau) / 5) * 0.282,
      dz = Math.sin((i * tau) / 5) * 0.282
    wire(
      [
        [a, 0.175, b],
        [a + dx * 0.7, 0.135, b + dz * 0.7],
        [a + dx, 0.103, b + dz],
      ],
      0.022,
      '#706c65',
    )
    oval(a + dx, 0.062, b + dz, 0.041, 0.046, 0.037, charcoal)
  }
  for (const [y, v, ht, dep] of [
    [0.5, 0, 0.101, 0.464],
    [0.882, -0.21, 0.437, 0.108],
  ]) {
    shop.part(
      new RoundedBoxGeometry(0.501, ht, dep, 3, 0.073),
      '#232630',
      new T.Matrix4().setPosition(a, y, b + v),
    )
  }
  box(a, 0.672, b - 0.241, 0.063, 0.389, 0.034, charcoal)
  // Matching twin wall lights flanking the balcony curtains.
  for (const u of [20.78, 25.356]) {
    cylinder(u, 1.98, -2.71, 0.109, 0.068, brass, 0.109, 'z')
    for (const s of [-1, 1]) {
      wire(
        [
          [u, 1.98, -2.74],
          [u + 0.104 * s, 1.979, -2.963],
          [u + 0.198 * s, 2.116, -3.059],
        ],
        0.022,
        brass,
      )
      shade(shop, u + s * 0.198, 2.102, -3.059, 0.112, 0.19)
    }
  }
}

export function parentsSuite(shop: Workshop) {
  const { box, decal } = shop
  const inner = hallEnd + 0.08
  box(22.52, 0.008, (inner - 2.68) / 2, 6.84, 0.016, -2.68 - inner, '#282d3a', 0, 0, false)
  // Dark woven oval rug beside the balcony.
  const mat = decal(
    24.429,
    0.022,
    -3.22,
    1.475,
    0.782,
    0,
    texture(512, 256, (c) => {
      c.fillStyle = '#2f2735'
      c.beginPath()
      c.ellipse(256, 128, 251, 119, 0, 0, tau)
      c.fill()
      c.strokeStyle = '#6c3948'
      for (let i = 0; i < 18; i++) {
        c.beginPath()
        c.ellipse(256, 128, 251 - 13.5 * i, 119 - 6.4 * i, 0, 0, tau)
        c.lineWidth = i === 0 || i === 3 ? 5 : 1
        c.stroke()
      }
    }),
    true,
  ).material
  mat.transparent = false
  mat.depthWrite = true
  mat.alphaTest = 0.5
  box(23.64, 2.638, -7.4, 4.6, 0.114, 0.038, oak, 0, 0, false)
  // Continue the dark loft finish over the shared stair wall.
  box(19.103, 1.355, -6.77, 0.009, 2.71, 3.66, '#3b404c', 0, 0, false)
  for (const [y, h] of [
    [0.076, 0.152],
    [2.64, 0.112],
  ])
    box(19.121, y, -6.77, 0.042, h, 3.66, '#3a2b27', 0, 0, false)
  makeBed(shop, 'parents')
  bedside(shop)
  storage(shop)
  workstation(shop)
  painting(shop, 19.146, 1.673, -5.63, 1.157, 0.738, Math.PI / 2, 'kistaWide', 'charcoal')
  box(21.072, 1.472, -8.39, 0.393, 0.037, 0.23, oak)
  painting(shop, 21.072, 1.663, -8.365, 0.264, 0.345, 0, 'gophop', 'charcoal')
  suiteDetails(shop)
}

export function elephantLamp(shop: Workshop) {
  const { box, cylinder, oval, wire } = shop
  const [x, , z, w, , d] = mortyStand
  const slate = '#2b303c'
  for (const s of [-1, 1]) {
    box(x + s * 0.254, 0.295, z, 0.063, 0.52, d, slate)
    for (const a of [-1, 1]) oval(x + s * 0.25, 0.055, z + a * 0.233, 0.056, 0.049, 0.056, slate)
  }
  box(x, 0.563, z, w, 0.066, d + 0.024, '#3a2b27')
  box(x, 0.463, z, w - 0.083, 0.126, d, '#4b2432')
  cylinder(x, 0.463, z + 0.305, 0.028, 0.052, brass, 0.028, 'z')
  box(x, 0.117, z, w - 0.068, 0.046, d, slate)
  for (let i = 0; i < 3; i++)
    box(
      x + 0.034 * Math.sin(i),
      0.173 + 0.048 * i,
      z + 0.037,
      0.357,
      0.041,
      0.263,
      ['#2d3240', '#4f2735', '#2a3a44'][i],
    )
  const ebony = '#26242e'
  for (const s of [-1, 1])
    for (const t of [-1, 1]) cylinder(x + s * 0.112, 0.682, z + t * 0.073, 0.034, 0.18, ebony, 0.048)
  oval(x, 0.789, z, 0.173, 0.12, 0.104, ebony)
  oval(x - 0.153, 0.799, z, 0.083, 0.086, 0.092, ebony)
  oval(x - 0.107, 0.81, z + 0.083, 0.063, 0.081, 0.028, '#383444')
  oval(x - 0.185, 0.813, z + 0.067, 0.009, 0.01, 0.01, '#00f5d4')
  wire(
    [
      [x - 0.202, 0.802, z],
      [x - 0.217, 0.674, z],
      [x - 0.283, 0.633, z],
      [x - 0.295, 0.653, z],
    ],
    0.021,
    ebony,
  )
  wire(
    [
      [x + 0.135, 0.827, z],
      [x + 0.19, 0.792, z],
      [x + 0.205, 0.678, z],
    ],
    0.009,
    ebony,
  )
  cylinder(x, 0.949, z, 0.018, 0.227, brass)
  shade(shop, x, 1.032, z, 0.225, 0.301, true)
  wire(
    [
      [x + 0.058, 0.699, z],
      [x + 0.299, 0.608, z],
      [x + 0.333, 0.147, z],
      [x + 0.218, 0.031, z - 0.122],
    ],
    0.008,
    charcoal,
  )
}

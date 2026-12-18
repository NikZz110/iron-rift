import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { drawPrint, poster, printTexture } from './gallery'
import { leaf } from './lounge'
import { beds, summerSeat, wardrobe } from './upstairs-plan'
import { texture, type Workshop } from './workshop'

const side = Math.PI / 2, tau = Math.PI * 2
const gold = '#c79642', ivory = '#2e313d', plum = '#26202e', rose = '#4f2432'

// The lights share one painted halo strip per wall. The cord and sockets
// stand off the paint so they keep their silhouette from the side.
function garland(shop: Workshop, x: number, z: number, angle: number, width: number, loops: number) {
  const count = loops * 7
  const at = (u: number) => 2.48 - 0.172 * Math.sin(Math.PI * (u * loops % 1))
  const point = (u: number) => [
    x + width * u * Math.cos(angle), at(u), z - width * u * Math.sin(angle),
  ]
  for (let i = 0; i < loops; i++)
    shop.wire(Array.from({ length: 8 }, (_, j) => point((i + j / 7) / loops)), 0.005, '#663a32', 14, 5)
  const glow = texture(1536, 192, c => {
    c.scale(1536 / (width + 0.38), 192 / 0.56)
    for (let i = 0; i <= count; i++) {
      const t = i / count, [a, b, d] = point(t)
      shop.box(a, b - 0.012, d, 0.017, 0.028, 0.017, '#794637', 0, 0, false)
      shop.oval(a, b - 0.043, d, 0.022, 0.028, 0.022, '#fff3a1')
      const u = 0.19 + width * t, v = 2.68 - b + 0.043
      const light = c.createRadialGradient(u, v, 0, u, v, 0.174)
      light.addColorStop(0, '#fffedb')
      light.addColorStop(0.13, '#ffdc7288')
      light.addColorStop(0.36, '#ff952a32')
      light.addColorStop(1, '#ff842300')
      c.fillStyle = light
      c.fillRect(u - 0.18, v - 0.18, 0.36, 0.36)
    }
  })
  const [a, , b] = point(0.5)
  const strip = shop.decal(a + 0.026 * Math.sin(angle), 2.4, b + 0.026 * Math.cos(angle),
    width + 0.38, 0.56, angle, glow)
  strip.material.emissiveMap = glow
  strip.material.emissive.set('#ffda84')
  strip.material.blending = T.AdditiveBlending
  strip.material.opacity = 0.72
}

type Snapshot = 'motorfest' | 'gophop' | 'kistaSq' | 'kistaWide' | 'frogLive' | 'ironTour' | 'metalRift' | 'neonBolt'
function snapshot(shop: Workshop, x: number, y: number, z: number, angle: number,
  art: Snapshot, tilt: number, w = 0.192) {
  const wide = art === 'kistaWide'
  const map = texture(224, 256, c => {
    c.translate(5, 23)
    c.fillStyle = '#181a24'
    c.fillRect(-2, -2, 218, 234)
    c.fillStyle = '#262a36'
    c.fillRect(0, 0, 214, 230)
    c.translate(11, 10)
    drawPrint(c, art, 192, wide ? 210 : 186)
    c.fillStyle = '#3b3e4ddd'
    c.rotate(-0.09)
    c.fillRect(61, -22, 79, 32)
  })
  map.name = art
  shop.decal(x, y, z, w, w * (wide ? 0.68 : 1.14), angle, map).rotateZ(tilt)
}

function posterWall(shop: Workshop) {
  garland(shop, 19.44, -10.61, Math.PI, 2.47, 3)
  garland(shop, 16.932, -10.65, side, 4.12, 4)
  poster(shop, 17.455, 1.475, -10.571, 0.518, 0.69, Math.PI, 'kistaWide', 0.056)
  for (const [x, y, art, tilt, w] of [
    [19.25, 1.945, 'gophop', 0.15, 0.229],
    [18.909, 1.928, 'kistaWide', -0.084, 0.274],
    [18.866, 1.708, 'kistaSq', -0.139, 0.157],
    [19.184, 0.864, 'ironTour', 0.1, 0.285],
    [18.849, 0.917, 'motorfest', -0.07, 0.193],
    [17.526, 2.038, 'frogLive', 0.063, 0.196],
    [17.482, 0.937, 'metalRift', -0.093, 0.31],
    [17.816, 0.936, 'neonBolt', 0.146, 0.169],
  ] as const) snapshot(shop, x, y, -10.573, Math.PI, art, tilt, w)
  snapshot(shop, 16.912, 1.842, -11.082, side, 'gophop', 0.13, 0.267)
  snapshot(shop, 16.914, 1.59, -11.163, side, 'kistaWide', -0.18, 0.221)
  snapshot(shop, 16.912, 0.845, -11.08, side, 'motorfest', -0.08, 0.169)

  // Blueprint schematic pinned in the hobby archive room above the desk.
  const bp = texture(384, 256, c => {
    c.fillStyle = '#14334d'
    c.fillRect(0, 0, 384, 256)
    c.strokeStyle = '#3c87b866'
    c.lineWidth = 1
    for (let gx = 0; gx < 384; gx += 24) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, 256); c.stroke() }
    for (let gy = 0; gy < 256; gy += 24) { c.beginPath(); c.moveTo(0, gy); c.lineTo(384, gy); c.stroke() }
    c.strokeStyle = '#dff6ff'
    c.lineWidth = 2.5
    c.strokeRect(24, 24, 336, 208)
    c.beginPath()
    c.arc(130, 128, 56, 0, Math.PI * 2)
    c.stroke()
    c.strokeStyle = '#ffd60a'
    c.strokeRect(216, 62, 118, 128)
    c.fillStyle = '#dff6ff'
    c.font = 'bold 16px monospace'
    c.fillText('STAGE RIG + AMP SCHEMATIC', 36, 48)
  })
  shop.decal(18.55, 1.56, -10.571, 0.72, 0.48, Math.PI, bp)
  // Olive-mustard & charcoal cushion on the beanbag.
  const [x, , z] = summerSeat
  const pose = new T.Matrix4().makeRotationFromEuler(new T.Euler(-0.48, 2.54, 0, 'YXZ'))
    .setPosition(x - 0.043, 0.619, z + 0.114)
  for (let i = 0; i < 8; i++) {
    const turn = pose.clone().multiply(new T.Matrix4().makeRotationZ(i * tau / 8))
    for (const outer of [true, false]) {
      const petal = new T.SphereGeometry(1, 12, 8)
      petal.scale(outer ? 0.093 : 0.049, 0.109, outer ? 0.085 : 0.038)
      petal.translate(0, outer ? 0.102 : 0.076, outer ? 0 : 0.075)
      shop.part(petal, outer ? '#7d793b' : '#2a303b', turn)
    }
  }
  shop.part(new T.SphereGeometry(0.062, 14, 10).translate(0, 0, 0.121), gold, pose)
}

function dressingArea(shop: Workshop) {
  const { box, cylinder, part, decal, wire } = shop
  const [x, , z, , h] = wardrobe
  const front = x - 0.373
  // Keep the entire stretch from the side of the wardrobe to the hall
  // available for the upstairs portal. Everything hangs on the doors.
  for (const s of [-1, 1]) {
    const a = z + s * 0.36
    box(x, h + 0.146, a, 0.429, 0.202, 0.576, s > 0 ? '#2b2f3b' : '#462532')
    box(x, h + 0.243, a, 0.454, 0.055, 0.607, s > 0 ? '#3a4050' : '#59303f')
    box(x - 0.217, h + 0.151, a, 0.012, 0.077, 0.164, gold)
    box(x - 0.226, h + 0.151, a, 0.008, 0.052, 0.134, '#1d2029')
  }
  snapshot(shop, front, 1.764, z - 0.383, -side, 'gophop', 0.126, 0.292)
  snapshot(shop, front - 0.004, 1.456, z - 0.274, -side, 'frogLive', -0.109, 0.195)
  snapshot(shop, front, 1.163, z - 0.411, -side, 'motorfest', 0.18, 0.227)
  const glass = texture(160, 640, c => {
    for (const [r, color] of [[0, '#1f212b'], [4, '#8a6840'], [11, '#3b2c2a'], [15, '#242630'], [18, '#5a6275']] as const) {
      c.beginPath()
      c.roundRect(r, r, 160 - 2 * r, 640 - 2 * r, 80 - r)
      c.fillStyle = color
      c.fill()
    }
    c.clip()
    const tint = c.createLinearGradient(0, 0, 0, 640)
    tint.addColorStop(0, '#2a2c3d')
    tint.addColorStop(0.59, '#4c3e56')
    tint.addColorStop(1, '#30293d')
    c.fillStyle = tint
    c.fillRect(0, 0, 160, 640)
    c.transform(1, -0.7, 0, 1, 0, 0)
    c.fillStyle = '#c8d6eb44'
    for (const y of [236, 316, 604]) c.fillRect(0, y, 170, y === 236 ? 61 : 18)
  })
  decal(front, 1.568, z + 0.215, 0.22, 0.956, -side, glass)
  cylinder(front - 0.001, 1.803, z + 0.623, 0.141, 0.011, '#191b24', 0.141, 'x')
  cylinder(front - 0.008, 1.803, z + 0.623, 0.057, 0.006, '#ff2e97', 0.057, 'x')
  poster(shop, front - 0.015, 1.807, z + 0.523, 0.307, 0.307, -side, 'kistaSq', 0.044)
  snapshot(shop, front, 1.491, z + 0.552, -side, 'ironTour', 0.16, 0.291)
  snapshot(shop, front, 1.273, z + 0.659, -side, 'neonBolt', -0.114, 0.166)
  const hook = z + 0.471
  cylinder(front - 0.03, 1.087, hook, 0.032, 0.091, gold, 0.032, 'x')
  for (const a of [front - 0.11, front - 0.035])
    wire([[a, 0.799, hook - 0.121], [front - 0.053, 1.112, hook - 0.013],
      [front - 0.053, 1.112, hook + 0.013], [a, 0.799, hook + 0.121]], 0.014, '#242731')
  part(new RoundedBoxGeometry(0.135, 0.412, 0.394, 3, 0.046), '#1f222b',
    new T.Matrix4().setPosition(front - 0.078, 0.609, hook))
  box(front - 0.078, 0.805, hook, 0.146, 0.039, 0.398, '#323746')
  decal(front - 0.147, 0.602, hook, 0.282, 0.282, -side, printTexture('ironTour'))
}

// A continuous throw runs across the mattress, around its shoulders and
// down both sides. Sample the same hem for each knot and tassel.
function textiles(shop: Workshop) {
  const { wire, cylinder, textured, part, decal } = shop
  const [x, , z] = beds.summer
  const wool = texture(256, 1024, c => {
    c.fillStyle = '#222530'
    c.fillRect(0, 0, 256, 1024)
    for (let i = 0; i < 256; i += 4) {
      c.fillStyle = i % 8 ? '#3b40522a' : '#12141c44'
      c.fillRect(i, 0, 2, 1024)
    }
    for (const i of [0, 1]) {
      c.fillStyle = '#6b2a3c'
      c.fillRect(6 + 237 * i, 0, 7, 1024)
      c.fillStyle = '#9c7344'
      for (let j = 0; j < 3; j++) c.fillRect(0, 27 + j * 18 + i * 925, 256, 8)
    }
  })
  const fold = (u: number, v: number, p: T.Vector3) => {
    const s = 1.15 - 2.3 * v, edge = Math.max(0, Math.abs(s) - 0.657)
    const a = Math.min(side, edge / 0.136)
    const drop = 0.136 * (1 - Math.cos(a)) + Math.max(0, edge - side * 0.136)
    const wave = 0.008 * Math.cos(29 * u + 2 * s) + 0.005 * Math.sin(17 * u - 3 * s)
    const crown = Math.max(0, 1 - (s / 0.66) ** 2)
    p.set(x + 0.382 + 0.541 * u + 0.022 * s,
      0.673 + 0.031 * crown - drop + wave * Math.cos(a) + 0.007 * Math.sin(8 * s),
      z + Math.sign(s) * (Math.min(0.657, Math.abs(s)) + (0.148 + 0.118 * drop + wave) * Math.sin(a)))
  }
  const throwMesh = textured(new ParametricGeometry(fold, 42, 70), wool)
  throwMesh.material.side = T.DoubleSide
  for (const v of [0, 1]) {
    const hem = Array.from({ length: 19 }, (_, i) => {
      const p = new T.Vector3()
      fold(i / 18, v, p)
      cylinder(p.x, p.y - 0.042, p.z, 0.012, 0.081, '#4d4654', 0.004)
      cylinder(p.x, p.y - 0.011, p.z, 0.009, 0.012, '#6b2a3c')
      return p.toArray()
    })
    wire(hem, 0.007, plum)
  }
  // Turn both selvedges under the top layer and into the quilt.
  for (const u of [0, 1]) {
    const seam = (t: number, v: number, p: T.Vector3) => {
      if (!u) t = 1 - t
      fold(u, v, p)
      const a = Math.min(side, Math.max(0, Math.abs(1.15 - 2.3 * v) - 0.657) / 0.136)
      p.y -= 0.09 * t * Math.cos(a)
      p.z -= Math.sign(0.5 - v) * 0.09 * t * Math.sin(a)
    }
    part(new ParametricGeometry(seam, 1, 70), '#20222c', new T.Matrix4())
    wire(Array.from({ length: 71 }, (_, i) => {
      const p = new T.Vector3()
      fold(u, i / 70, p)
      return p.toArray()
    }), 0.008, '#1a1c24')
  }

  const turn = 1.26
  part(new T.BoxGeometry(0.279, 0.024, 0.352), '#1f222b',
    new T.Matrix4().makeRotationY(turn).setPosition(x + 0.624, 0.716, z + 0.175))
  decal(x + 0.624, 0.729, z + 0.175, 0.282, 0.355, 0, printTexture('frogLive', 320, 384), true).rotateZ(turn)

  const rug = texture(384, 768, c => {
    c.fillStyle = '#2a2c38'
    c.fillRect(0, 0, 384, 768)
    for (let i = 0; i < 768; i += 4) {
      c.fillStyle = '#14161e55'
      c.fillRect(0, i, 384, 1)
    }
    c.strokeStyle = '#9c7344'
    for (const i of [14, 26, 33]) {
      c.lineWidth = i === 14 ? 8 : 3
      c.strokeRect(i, i, 384 - 2 * i, 768 - 2 * i)
    }
    for (let i = -3; i <= 3; i++) {
      c.save()
      c.translate(192, 384 + 91 * i)
      c.rotate(Math.PI / 4)
      c.lineWidth = 6
      c.strokeStyle = '#6b2a3c'
      c.strokeRect(-15, -15, 30, 30)
      c.fillStyle = '#9c7344'
      for (const x of [-16, 16]) for (const y of [-16, 16]) c.fillRect(x - 5, y - 5, 10, 10)
      c.restore()
    }
  })
  decal(19.832, 0.037, -12.953, 0.884, 1.85, 0, rug, true)
  for (const s of [-1, 1]) for (let i = -18; i <= 18; i++)
    shop.box(19.832 + i * 0.024, 0.024, -12.953 + s * 0.973, 0.014, 0.009, 0.057, '#3c3947', 0, 0, false)
}

function greenery(shop: Workshop) {
  const { cylinder, wire } = shop
  const green = ['#7aa02a', '#b9c834', '#559039', '#adb537']
  for (const [x, y, z, r] of [[17.19, 2.099, -14.211, 0.131], [19.862, 0.813, -15.168, 0.079]]) {
    cylinder(x, y + r * 0.603, z, r * 0.775, r * 1.206, r > 0.1 ? '#df763e' : ivory, r)
    cylinder(x, y + r * 1.206, z, r * 1.08, r * 0.221, gold)
    cylinder(x, y + r * 1.324, z, r * 0.936, 0.009, '#603c30')
    const base = new T.Vector3(x, y + r * 1.373, z)
    for (let i = 0; i < 13; i++)
      leaf(shop, base, i * 2.4, r * (1.545 - 0.047 * i), 0.46 - 0.112 * i, green[i % 4])
    if (r < 0.1) continue
    for (const s of [-1, 1]) {
      const vine = [base.toArray(), [x + 0.036, 2.206, z + 0.18]]
      for (let i = 0; i < (s > 0 ? 8 : 4); i++) {
        const node = new T.Vector3(x + s * 0.078 + 0.024 * Math.sin(i), 2.132 - i * 0.074, -13.93)
        vine.push(node.toArray())
        leaf(shop, node, i % 2 ? -0.55 : -2.51, 0.128, 0.99, green[i % 4])
      }
      wire(vine, 0.006, green[2])
    }
  }
}

function windowDesk(shop: Workshop) {
  const { part, box, cylinder, wire, decal, oval } = shop
  decal(19.56, 0.84, -15.06, 0.349, 0.242, 0, printTexture('metalRift', 400, 290), true)
  box(19.282, 0.823, -14.986, 0.016, 0.016, 0.174, '#242731', 0, 0, false)
  cylinder(19.282, 0.823, -14.89, 0.008, 0.022, gold, 0, 'z')
  for (let i = 0; i < 3; i++) {
    const x = 20.09 - 0.009 * i, y = 0.814 + 0.046 * i
    box(x, y + 0.023, -14.943, 0.224, 0.042, 0.269, ['#292c38', '#4f2432', '#26344a'][i])
    box(x, y + 0.023, -14.809, 0.201, 0.027, 0.004, '#8d877a')
  }
  // Matte black & brass studio desk lamp.
  cylinder(19.211, 0.831, -15.162, 0.107, 0.036, '#1f222b', 0.09)
  cylinder(19.211, 0.855, -15.162, 0.091, 0.018, '#2d313d', 0.05)
  const neck = [[19.211, 0.857, -15.162], [19.177, 1.164, -15.206],
    [19.247, 1.298, -15.216], [19.353, 1.298, -15.218], [19.403, 1.246, -15.2]]
  wire(neck, 0.016, '#262934')
  for (const y of [0.889, 0.921, 0.953]) cylinder(19.207 - (y - 0.889) * 0.131, y, -15.17, 0.021, 0.019, gold)
  const pose = new T.Matrix4().makeRotationFromEuler(new T.Euler(-0.31, 0, 0.444))
    .setPosition(19.439, 1.179, -15.18)
  part(new T.CylinderGeometry(0.056, 0.132, 0.141, 24), '#232630', pose)
  part(new T.CylinderGeometry(0.136, 0.136, 0.016, 24).translate(0, -0.068, 0), gold, pose)
  part(new T.SphereGeometry(0.092, 20, 12).scale(1, 0.441, 1).translate(0, -0.066, 0), '#fff0a6', pose)
  for (const s of [-1, 1]) oval(19.56 + s * 1.023, 2.526, -15.312, 0.046, 0.042, 0.042, gold)
}

export function summerDetails(shop: Workshop) {
  posterWall(shop)
  dressingArea(shop)
  textiles(shop)
  greenery(shop)
  windowDesk(shop)
}

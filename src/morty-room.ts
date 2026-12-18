import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { drawPrint, poster, printTexture } from './gallery'
import { gamepads } from './media'
import { mortySeat, mortyStand, trunk } from './upstairs-plan'
import { texture, type Workshop } from './workshop'

const tau = Math.PI * 2, side = Math.PI / 2
const gold = '#c79642', red = '#5c2635', blue = '#27354a', dark = '#20222c', paper = '#333744'

// Bookcase vinyl stack & hoodie details (kids' toys removed).
function toys(shop: Workshop) {
  const { box, wire } = shop
  const y = 0.919
  const colors = ['#4d2332', '#263245', '#2a2d38', '#3d2a25']
  for (let i = 0; i < 4; i++) {
    box(22.017, y + 0.021 + i * 0.042, -11.225, 0.245, 0.042, 0.238, colors[i])
    box(22.141, y + 0.021 + i * 0.042, -11.225, 0.005, 0.024, 0.219, '#9e978a')
  }
  // Drawstrings and patch pockets on the black hoodie.
  for (const s of [-1, 1]) {
    const a = 22.389 + s * 0.054
    wire([[a, 1.511, -10.716], [a + s * 0.007, 1.43, -10.742], [a, 1.354 + s * 0.023, -10.75]], 0.005, '#595f70')
    box(a, 1.044, -10.731, 0.078, 0.094, 0.009, '#1b1d26', s * 0.103)
  }
}

function windowSeat(shop: Workshop) {
  const { box, part, cylinder, oval, decal } = shop
  // Circular dark rock vinyl-record rug replacing the kids' space rug.
  const rug = texture(1024, 1024, c => {
    c.beginPath()
    c.arc(512, 512, 510, 0, tau)
    c.clip()
    c.fillStyle = '#1b1d26'
    c.fillRect(0, 0, 1024, 1024)
    for (let r = 190; r < 490; r += 16) {
      c.beginPath()
      c.arc(512, 512, r, 0, tau)
      c.lineWidth = r % 64 === 0 ? 3 : 1.5
      c.strokeStyle = r % 64 === 0 ? '#32374a' : '#252936'
      c.stroke()
    }
    c.fillStyle = '#5c2335'
    c.beginPath()
    c.arc(512, 512, 165, 0, tau)
    c.fill()
    c.strokeStyle = '#00f5d4'
    c.lineWidth = 5
    c.stroke()
    c.fillStyle = '#12141c'
    c.beginPath()
    c.arc(512, 512, 26, 0, tau)
    c.fill()
    c.fillStyle = '#f2f5ff'
    c.font = 'bold 46px sans-serif'
    c.textAlign = 'center'
    c.fillText('IRON M1LF', 512, 435)
    c.fillStyle = '#00f5d4'
    c.font = 'bold 30px monospace'
    c.fillText('33 RPM', 512, 622)
    for (const [r, w, stroke] of [[499, 24, '#13151d'], [495, 2, '#9c7344'], [504, 3, '#3c4256']] as const) {
      c.beginPath()
      c.arc(512, 512, r, 0, tau)
      c.lineWidth = w
      c.setLineDash(w === 2 ? [8, 6] : [])
      c.strokeStyle = stroke
      c.stroke()
    }
  })
  decal(24.48, 0.026, -12.92, 2.5, 2.5, 0, rug, true)
  for (const s of [-1, 1]) {
    oval(25.865, 2.526, -13 + s * 0.894, 0.043, 0.043, 0.052, gold)
    for (let i = 0; i < 4; i++) {
      const z = -13 + s * (0.532 + 0.064 * i), x = 25.79 - 0.028 * (i % 2)
      part(new T.TorusGeometry(0.047, 0.009, 6, 16), gold,
        new T.Matrix4().setPosition(25.865, 2.526, z))
      box((x + 25.865) / 2, 2.47, z, 25.897 - x, 0.048, 0.039, '#232a38')
      box(x, 0.914, z, 0.056, 0.036, 0.089, '#4c3a2c')
      box(x, 0.957, z, 0.056, 0.012, 0.089, '#7a5c3c', 0, 0, false)
    }
  }
  const [x, , z, w, , d] = trunk
  for (const s of [-1, 1]) {
    const v = z + s * (d / 2 - 0.028)
    for (const y of [0.072, 0.424]) {
      box(x, y, v, w + 0.038, 0.077, 0.078, '#4a352b')
      cylinder(x - w / 2 - 0.022, y, v, 0.012, 0.011, gold, 0.012, 'x')
    }
    for (const y of [0.109, 0.243, 0.418])
      cylinder(x - 0.298, y, z + s * 0.386, 0.009, 0.012, gold, 0.009, 'x')
  }
  box(x - 0.315, 0.39, z, 0.027, 0.051, 0.122, '#6b5034')
  box(x - 0.341, 0.286, z, 0.009, 0.021, 0.009, dark, 0, 0, false)
  const patch = texture(224, 224, c => {
    c.beginPath()
    c.arc(112, 112, 110, 0, tau)
    c.clip()
    drawPrint(c, 'ironTour', 224, 224)
  })
  decal(x - w / 2 - 0.003, 0.222, z + 0.224, 0.201, 0.201, -side, patch).rotateZ(-0.334)
  decal(x - w / 2 - 0.003, 0.217, z - 0.225, 0.165, 0.171, -side, printTexture('neonBolt')).rotateZ(0.115)
  for (let i = 0; i < 5; i++) {
    const pose = new T.Matrix4().makeRotationY(-side + Math.sin(i) * 0.102)
      .setPosition(x, 0.476 + i * 0.019, z + 0.031)
    part(new T.BoxGeometry(0.247, 0.019, 0.323), [blue, '#2c303d', red, '#252834', '#4a352c'][i], pose)
  }
  decal(x, 0.563, z + 0.031, 0.25, 0.327, 0, printTexture('frogLive', 300, 372), true)
    .rotateZ(-side + Math.sin(4) * 0.102)

  const [a, , b] = mortySeat
  gamepads(shop, new T.Matrix4().makeRotationFromEuler(new T.Euler(-1.295, -0.57, 0, 'YXZ'))
    .scale(new T.Vector3(0.001, 0.001, 0.001)).setPosition(a, 0.516, b + 0.055))
}

function bedside(shop: Workshop) {
  const { box, oval, cylinder, wire, decal } = shop
  // Band posters on the headboard wall.
  poster(shop, 22.168, 1.77, -15.432, 0.714, 1.192, 0, 'kistaSq', -0.025)
  poster(shop, 21.981, 0.905, -15.432, 0.377, 0.348, 0, 'metalRift', -0.089)
  poster(shop, 22.381, 0.988, -15.432, 0.214, 0.227, 0, 'neonBolt', 0.106)
  poster(shop, 22.257, 0.62, -15.432, 0.227, 0.203, 0, 'gophop', 0.042)
  for (const [x, y] of [[22.163, 2.359], [21.955, 1.072], [22.387, 1.097], [22.252, 0.722]])
    box(x, y, -15.428, 0.069, 0.027, 0.004, '#323644', -0.105, 0, false)

  const [x, , z] = mortyStand
  box(x + 0.135, 0.663, z + 0.202, 0.23, 0.134, 0.124, '#242731')
  const digits = texture(256, 128, c => {
    c.fillStyle = '#111620'
    c.fillRect(0, 0, 256, 128)
    c.fillStyle = '#00f5d4'
    c.font = 'bold 82px monospace'
    c.textAlign = 'center'
    c.fillText('23:59', 128, 93)
  })
  const clock = decal(x + 0.135, 0.663, z + 0.267, 0.203, 0.098, 0, digits)
  clock.material.emissiveMap = digits
  clock.material.emissive.set('#00f5d4')
  for (const s of [-1, 1]) box(x + 0.135 + s * 0.056, 0.733, z + 0.195, 0.058, 0.012, 0.023, '#ff2e97')
  wire([[x + 0.128, 1.094, z + 0.076], [x + 0.128, 0.912, z + 0.076]], 0.004, gold)
  oval(x + 0.128, 0.902, z + 0.076, 0.014, 0.022, 0.014, gold)
  const cast = texture(256, 256, c => {
    const glow = c.createRadialGradient(128, 128, 0, 128, 128, 128)
    glow.addColorStop(0, '#ff6a47aa')
    glow.addColorStop(0.4, '#c4326e55')
    glow.addColorStop(1, '#50183c00')
    c.fillStyle = glow
    c.fillRect(0, 0, 256, 256)
  })
  const light = decal(x, 1.085, -15.436, 1.143, 1.156, 0, cast)
  light.material.blending = T.AdditiveBlending

  const wave = texture(256, 128, c => {
    c.fillStyle = '#0e1d26'
    c.fillRect(0, 0, 256, 128)
    c.fillStyle = '#1b4a56'
    for (let i = 0; i < 256; i += 16) {
      c.fillRect(i, 0, 1, 128)
      c.fillRect(0, i, 256, 1)
    }
    c.beginPath()
    for (let i = 0; i < 256; i++) c.lineTo(i, 64 - Math.sin(i / 11) * 36 + Math.sin(i / 4) * 14)
    c.strokeStyle = '#00f5d4'
    c.lineWidth = 6
    c.stroke()
  })
  const screen = decal(23.459, 1.986, -15.078, 0.143, 0.082, 0, wave)
  screen.material.emissiveMap = wave
  screen.material.emissive.set('#00f5d4')
  for (let i = 0; i < 3; i++)
    box(23.079, 1.852 + i * 0.055, -15.132, 0.172, 0.032, 0.006, '#8a857b')
  for (const a of [-0.181, 0.18])
    cylinder(23.506 + a, 2.076, -15.102, 0.008, 0.007, '#8d94a6', 0.008, 'z')
}

function studyDesk(shop: Workshop) {
  const { box, cylinder, part, decal, wire } = shop
  const back = Math.PI
  // Band setlist & chord notebook on the desk.
  decal(24.97, 0.84, -10.92, 0.348, 0.242, 0, printTexture('metalRift', 384, 280), true).rotateZ(back)
  box(24.739, 0.823, -10.996, 0.016, 0.017, 0.191, '#262a36')
  cylinder(24.739, 0.823, -10.889, 0.008, 0.026, gold, 0.001, 'z')
  cylinder(24.739, 0.823, -11.097, 0.008, 0.019, red, 0.008, 'z')
  const spines = ['#4d2332', '#263346', '#2e2c38']
  for (let i = 0; i < 3; i++) {
    const x = 25.267 + 0.012 * Math.cos(i * 2), y = 0.84 + i * 0.055
    box(x, y, -10.798, 0.283, 0.055, 0.239, spines[i])
    box(x - 0.142, y, -10.797, 0.006, 0.038, 0.221, '#9a9386')
    for (const s of [-1, 1]) box(x + s * 0.116, y, -10.919, 0.009, 0.049, 0.005, gold)
  }
  const titles = texture(384, 224, c => {
    c.textAlign = 'center'
    c.font = 'bold 46px sans-serif'
    c.fillStyle = '#00f5d4'
    for (const [i, title] of ['Riffs', 'Amps', 'Tour'].entries()) c.fillText(title, 192, 52 + i * 75)
  })
  decal(25.267, 0.895, -10.925, 0.224, 0.166, back, titles)
  const lamp = new T.Matrix4().makeRotationZ(-0.617).setPosition(25.22, 1.353, -10.918)
  part(new T.CylinderGeometry(0.113, 0.118, 0.014, 24).translate(0, -0.075, 0), '#7a5c3c', lamp)
  part(new T.SphereGeometry(0.091, 20, 10).scale(1, 0.37, 1).translate(0, -0.081, 0), '#fff0a6', lamp)
  cylinder(25.494, 1.218, -10.932, 0.02, 0.016, gold, 0.02, 'z')
  wire([[25.577, 0.833, -10.918], [25.68, 0.823, -10.902], [25.758, 0.727, -10.891],
    [25.819, 0.282, -10.861], [25.93, 0.201, -10.825]], 0.008, dark)
  box(25.932, 0.201, -10.825, 0.015, 0.175, 0.114, paper)
  // Iron M1LF band & dark rock posters beside the desk.
  poster(shop, 25.576, 1.955, -10.573, 0.377, 0.395, back, 'motorfest', 0.067)
  poster(shop, 25.606, 1.523, -10.573, 0.337, 0.303, back, 'kistaSq', -0.075)
  poster(shop, 25.358, 1.634, -10.574, 0.147, 0.197, back, 'neonBolt', 0.081)
  for (const [i, art] of (['gophop', 'ironTour', 'frogLive', 'metalRift'] as const).entries()) {
    const s = i % 2 ? -1 : 1
    poster(shop, 24.286 + s * 0.022, 2.084 - 0.224 * i, -10.573, 0.13, 0.174, back, art, 0.125 * s)
  }
}

function collection(shop: Workshop) {
  const { box, oval, cylinder, wire, part, textured, decal } = shop
  // Shelf globe with a tilted brass meridian and a dark walnut foot.
  const x = 22.038, z = -11.674
  cylinder(x, 1.727, z, 0.088, 0.043, '#3c2a24', 0.052)
  cylinder(x, 1.76, z, 0.018, 0.049, gold)
  textured(new T.SphereGeometry(0.108, 24, 16).rotateX(-0.37).translate(x, 1.883, z),
    printTexture('world', 384, 192))
  wire(Array.from({ length: 17 }, (_, i) => {
    const a = i * Math.PI / 16 + 0.37
    return [x, 1.883 + 0.126 * Math.cos(a), z - 0.126 * Math.sin(a)]
  }), 0.007, gold)
  // Face-out band vinyl sleeve on the second shelf and a dark festival ribbon.
  box(22.075, 0.677, z, 0.073, 0.302, 0.218, '#232630')
  decal(22.113, 0.677, z, 0.213, 0.293, side, printTexture('kistaSq'))
  const a = 25.612
  for (const s of [-1, 1])
    box(a + s * 0.045, 1.222, -14.093, 0.077, 0.303, 0.012, '#5c2334', s * 0.205)
  for (let i = 0; i < 14; i++)
    oval(a + 0.079 * Math.cos(tau * i / 14), 1.372 + 0.079 * Math.sin(tau * i / 14),
      -14.078, 0.033, 0.033, 0.014, i % 2 ? '#782c42' : '#4a1c2a')
  cylinder(a, 1.372, -14.058, 0.066, 0.024, '#361824', 0.066, 'z')
  cylinder(a, 1.372, -14.042, 0.048, 0.009, gold, 0.048, 'z')
  // Small brass plaque on each music award base.
  box(25.57, 1.602, -14.693, 0.243, 0.044, 0.241, '#262933')
  for (const v of [-14.69, -14.328])
    box(25.456, 1.609, v, 0.022, 0.032, 0.088, gold)
  for (const s of [-1, 1]) {
    oval(25.54, 1.952, -14.328 + s * 0.021, 0.011, 0.013, 0.011, '#00f5d4')
    box(25.555, 1.828, -14.328 + s * 0.068, 0.071, 0.047, 0.041, gold)
  }
  part(new RoundedBoxGeometry(0.013, 0.064, 0.085, 1, 0.006), gold,
    new T.Matrix4().setPosition(25.524, 1.795, -14.328))
}

export function mortyDetails(shop: Workshop) {
  toys(shop)
  windowSeat(shop)
  bedside(shop)
  studyDesk(shop)
  collection(shop)
}

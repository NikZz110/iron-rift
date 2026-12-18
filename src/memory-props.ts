import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, type Kit } from './lab-kit'
import { buildElectricGuitar, buildEnergyWeaponStand, buildFlightCase } from './kulibin-props'
import { archive, chairYaw, reader } from './underground-plan'

const ink = '#161a22'
const graphite = '#252a34'
const steel = '#3e4759'
const alloy = '#8b96a8'
const yellow = '#fcee09'
const copper = '#c47843'
const diode = '+#00f5d4'
const magenta = '+#ff2e97'
const half = Math.PI / 2

function hardware(k: Kit) {
  function pad(x: number, y: number, z: number, w: number, h: number, d: number,
    radius: number, color: string, pitch = 0) {
    k.part(new RoundedBoxGeometry(w, h, d, 2, radius), color, x, y, z, 0, 0, pitch)
  }
  function disc(x: number, y: number, z: number, r: number, d: number, color: string, yaw = half) {
    k.part(new T.CylinderGeometry(r, r, d, 24), color, x, y, z, yaw, 0, half)
  }
  function cable(points: number[][], r: number, color: string) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
    k.part(new T.TubeGeometry(curve, 36, r, 8), color, 0, 0, 0)
  }
  return { pad, disc, cable }
}

/**
 * Replaces the old Mind Blowers memory-wiper recliner with a central
 * Cyberpunk Holographic Engineering Table showcasing a floating Portal Core
 * & Holographic Electric Guitar + prototype gadgets on the rim.
 */
export function recliner(room: T.Group) {
  const table = mount(room, 'Holographic engineering table', 0, 0, 0, chairYaw)
  const k = kit(table)
  const { drum, box, part } = k

  // Heavy octagonal cyberpunk pedestal base (fits cleanly inside the central footprint)
  drum(0, 0.08, 0, 0.86, 0.16, ink, 0.82, 8)
  drum(0, 0.18, 0, 0.78, 0.05, yellow, 0.78, 8)
  drum(0, 0.48, 0, 0.58, 0.56, graphite, 0.66, 8)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    box(Math.sin(a) * 0.62, 0.48, Math.cos(a) * 0.62, 0.1, 0.48, 0.08, steel, a)
    box(Math.sin(a) * 0.66, 0.48, Math.cos(a) * 0.66, 0.036, 0.34, 0.024, i % 2 ? diode : '+#fcee09', a)
  }
  // Wide circular holo-deck tabletop (y = 0.82..0.94)
  drum(0, 0.84, 0, 1.06, 0.12, graphite, 1.08, 32)
  drum(0, 0.91, 0, 1.08, 0.032, yellow, 1.08, 32)
  drum(0, 0.935, 0, 0.94, 0.025, ink, 0.94, 32)
  // Recessed luminous turquoise holo-emitter plate & concentric rings
  drum(0, 0.952, 0, 0.72, 0.014, '+#0d3d42', 0.72, 32)
  part(new T.TorusGeometry(0.72, 0.018, 8, 40), diode, 0, 0.96, 0, 0, 0, half)
  part(new T.TorusGeometry(0.46, 0.014, 8, 32), '+#fcee09', 0, 0.96, 0, 0, 0, half)
  part(new T.TorusGeometry(0.24, 0.012, 8, 24), magenta, 0, 0.96, 0, 0, 0, half)

  // Floating Alien Portal Core & Gyroscopic Emitter Rings hovering above the table!
  part(new T.OctahedronGeometry(0.22, 0).scale(0.9, 1.45, 0.9), diode, 0, 1.46, 0, 0.4, 0.2)
  part(new T.TorusGeometry(0.42, 0.016, 8, 36), '+#fcee09', 0, 1.46, 0, 0.55, 0.4)
  part(new T.TorusGeometry(0.52, 0.014, 8, 36), magenta, 0, 1.46, 0, -0.45, -0.55)
  part(new T.TorusGeometry(0.62, 0.012, 8, 40), diode, 0, 1.46, 0, 0.15, 0, half)

  // Compact prototype toolkits & glowing energy cells on the table rim
  for (let i = 0; i < 4; i++) {
    const a = i * half + 0.4
    const rx = Math.sin(a) * 0.84, rz = Math.cos(a) * 0.84
    if (i % 2 === 0) {
      buildFlightCase(k, rx, 0.94, rz, 0.28, 0.12, 0.2, a, yellow)
    } else {
      drum(rx, 1.03, rz, 0.065, 0.18, ink, 0.065, 12)
      drum(rx, 1.03, rz, 0.045, 0.13, i === 1 ? diode : magenta, 0.045, 12)
      drum(rx, 1.13, rz, 0.07, 0.025, copper, 0.07, 12)
    }
  }
  k.finish(true)

  // Floating translucent holo-beam cone + tilted Holographic Electric Guitar above the portal core!
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.58, 0.36, 0.72, 32, 1, true),
    new T.MeshBasicMaterial({
      color: '#00f5d4',
      transparent: true,
      opacity: 0.14,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  beam.position.set(0, 1.32, 0)
  table.add(beam)

  // Glowing cyberpunk electric guitar prototype displayed right beside the portal core!
  buildElectricGuitar(table, 0.24, 1.56, 0.08, -0.55, -0.42, 0.28, '#00f5d4', '#161a22', '+#fcee09')
}

function face(parent: T.Group, map: T.Texture, x: number, y: number, z: number,
  width: number, height: number, yaw = 0, pitch = 0) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }))
  mesh.position.set(x, y, z)
  mesh.rotation.set(pitch, yaw, 0, 'YXZ')
  parent.add(mesh)
  return mesh
}

/**
 * Replaces the old Mind Blowers headset cart with a Cyberpunk Holo-Projector
 * & Portal Energy-Weapon Prototype Console (keeps exact E interaction & holo screen!).
 */
export function cart(room: T.Group, details: T.Texture, frames: T.Texture) {
  const consoleCart = new T.Group()
  consoleCart.position.set(reader.x - archive.x, 0, reader.z - archive.z)
  consoleCart.rotation.y = 0.22
  room.add(consoleCart)
  const k = kit(consoleCart)
  const { pad, disc, cable } = hardware(k)
  const { box, drum } = k

  // Heavy industrial casters
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = s * 0.438, z = t * 0.23
      drum(x, 0.164, z, 0.031, 0.119, steel)
      disc(x, 0.085, z, 0.084, 0.062, ink)
      disc(x, 0.085, z, 0.047, 0.066, yellow)
      disc(x, 0.085, z, 0.02, 0.074, ink)
    }
    const panel = details.clone()
    panel.repeat.set(0.486, 0.486)
    panel.offset.set(s < 0 ? 0.507 : 0.007, 0.507)
    panel.needsUpdate = true
    face(consoleCart, panel, s * 0.552, 0.606, 0, 0.533, 0.533, s * half)
  }
  pad(0, 0.224, 0, 1.102, 0.089, 0.65, 0.024, ink)
  pad(0, 0.589, 0, 1.1, 0.719, 0.658, 0.028, graphite)
  pad(0, 0.563, 0.324, 1, 0.495, 0.043, 0.019, ink)
  pad(0, 0.563, 0.342, 0.981, 0.472, 0.04, 0.018, '#323a4a')
  pad(-0.15, 0.637, 0.365, 0.501, 0.13, 0.022, 0.011, graphite)
  box(-0.15, 0.634, 0.38, 0.443, 0.069, 0.012, ink)
  for (const dx of [-0.271, -0.135, -0.02]) box(dx, 0.64, 0.389, 0.069, 0.025, 0.01, diode)
  for (let i = 0; i < 7; i++) box(0.192 + i * 0.035, 0.51, 0.366, 0.015, 0.191, 0.012, copper)
  pad(0, 0.929, 0, 1.141, 0.07, 0.686, 0.027, graphite)
  pad(0, 0.98, 0, 1.157, 0.074, 0.699, 0.023, yellow)

  // Mounted Portal Energy-Rifle Prototype on the left side of the deck (replacing the white Mind Blowers helmet!)
  buildEnergyWeaponStand(k, -0.26, 1.015, -0.04, 0.15, 0.72)

  // Angled diagnostic monitor & 3 glowing portal blueprint cartridges on the right
  pad(0.272, 1.148, -0.145, 0.523, 0.372, 0.268, 0.039, graphite, -0.38)
  pad(0.272, 1.186, -0.038, 0.528, 0.367, 0.067, 0.026, yellow, -0.38)
  pad(0.262, 1.2, 0, 0.448, 0.303, 0.041, 0.02, ink, -0.38)
  frames.repeat.set(0.49, 0.49)
  face(consoleCart, frames, 0.262, 1.209, 0.021, 0.423, 0.278, 0, -0.38)
  const colors = ['+#00f5d4', '+#fcee09', '+#ff2e97']
  for (const [i, color] of colors.entries()) {
    const x = 0.09 + i * 0.167
    drum(x, 1.038, 0.224, 0.064, 0.044, ink)
    drum(x, 1.049, 0.224, 0.065, 0.008, diode)
    drum(x, 1.143, 0.224, 0.043, 0.164, color)
    k.oval(x, 1.224, 0.224, 0.043, 0.045, 0.043, color)
  }
  pad(0, 0.588, -0.334, 0.964, 0.543, 0.031, 0.015, graphite)
  pad(0, 0.588, -0.351, 0.93, 0.51, 0.031, 0.015, steel)
  for (const [x, y] of [[-0.175, 0.65], [0.29, 0.49]]) {
    disc(x, y, -0.367, 0.076, 0.037, ink, 0)
    disc(x, y, -0.39, 0.059, 0.029, alloy, 0)
    disc(x, y, -0.404, 0.043, 0.028, ink, 0)
  }
  // Power umbilical cable linking console to central holo-table pedestal.
  cable([[0.29, 0.49, -0.32], [0.29, 0.49, -0.44], [0.39, 0.089, -0.58], [0.82, 0.028, -0.68],
    [1.116, 0.028, -0.41], [1.26, 0.057, -0.31], [1.34, 0.27, -0.204]], 0.026, ink)
  pad(0.257, 1.357, -0.168, 0.278, 0.042, 0.07, 0.014, ink)
  box(0.257, 1.38, -0.168, 0.222, 0.012, 0.029, diode)
  k.finish(true)

  const projection = new T.Group()
  consoleCart.add(projection)
  const image = face(projection, frames, 0, 2.096, -0.218, 1.45, 0.96)
  image.material.side = T.DoubleSide
  const fan = new T.BufferGeometry()
  fan.setAttribute('position', new T.Float32BufferAttribute([
    0.14, 1.38, -0.168, 0.37, 1.38, -0.168, 0.73, 1.61, -0.218, -0.73, 1.61, -0.218,
  ], 3))
  fan.setIndex([0, 1, 2, 0, 2, 3])
  const beam = new T.MeshBasicMaterial({
    transparent: true, opacity: 0.29, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending,
  })
  projection.add(new T.Mesh(fan, beam))
  const frame = kit(projection)
  for (const s of [-1, 1]) {
    frame.box(0, 2.096 + s * 0.486, -0.218, 1.488, 0.014, 0.016, diode)
    frame.box(s * 0.734, 2.096, -0.218, 0.012, 0.96, 0.016, diode)
  }
  frame.finish()
  return (selected: number) => {
    frames.offset.set(0.005 + 0.5 * (selected % 2), selected < 2 ? 0.505 : 0.005)
    projection.visible = selected !== 0
    if (selected) beam.color.set(colors[selected - 1].slice(1))
  }
}

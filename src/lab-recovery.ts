import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { aerate, kit, mount, pipe, vessel, type Kit } from './lab-kit'
import { disc, knob } from './lab-instruments'
import { buildDrumKitRepair, buildElectricGuitar } from './kulibin-props'

const dark = '#181c24', armor = '#2b313e', silver = '#848fa3', aqua = '+#00f5d4'
const brass = '#c47843', half = Math.PI / 2

export function recovery(parent: T.Group) {
  const suite = mount(parent, 'Recovery bays', 0, 0, 0)
  const k = kit(suite)
  const { box, drum } = k
  const critters: T.Group[] = []
  const streams = [] as Array<(time: number) => void>
  // Left bay (-0.2): Alien Portal Artifact Stabilizer Chamber (turquoise crystal in copper rings).
  const x = -0.2
  const light = '+#00f5d4'
  box(x, 1.47, 8.263, 2.08, 2.94, 0.461, armor)
  box(x, 1.501, 8.014, 1.936, 2.624, 0.076, dark)
  for (const s of [-1, 1]) {
    box(x + s * 0.836, 1.426, 7.964, 0.05, 2.21, 0.084, light)
    for (let i = 0; i < 7; i++) box(x + s * 0.683, 0.731 + i * 0.268, 7.942, 0.17, 0.056, 0.071, armor)
  }
  for (const y of [0.194, 2.688]) {
    drum(x, y, 7.662, 0.766, 0.352, dark, 0.794, 12)
    drum(x, y, 7.662, 0.8, 0.067, armor, 0.806, 12)
    drum(x, y + (y < 1 ? 0.184 : -0.184), 7.662, 0.661, 0.035, light)
  }
  vessel(suite, 0.655, 2.149, light.slice(1), false).position.set(x, 0.37, 7.662)
  streams.push(aerate(suite, x, 0.406, 7.662, 0.563, 2.063, light.slice(1)))
  critters.push(jelly(suite, x))
  plumbing(k, x, light)

  // Right bay (+2.5): FULL DRUM KIT REPAIR ZONE (kick drum, snare on stand, floor tom, crash & ride cymbals)!
  box(2.5, 1.47, 8.38, 2.08, 2.94, 0.22, dark)
  box(2.5, 2.75, 8.25, 1.92, 0.08, 0.06, '+#fcee09')
  buildDrumKitRepair(suite, 2.5, 0, 7.62, Math.PI)

  const pulse = bedside(suite)
  table(suite, k)
  lamp(suite, k)
  k.finish(true)
  return (time: number) => {
    pulse.position.x = -0.216 + 0.428 * ((time * 0.58) % 1)
    for (const [i, body] of critters.entries()) {
      streams[i](time)
      body.position.y = 1.48 + 0.076 * Math.sin(time * 0.85 + i * 3)
      body.rotation.z = 0.089 * Math.sin(time * 0.77 + i * 2)
      body.rotation.y = 0.24 * Math.sin(time * 0.58 + i)
    }
  }
}

function table(suite: T.Group, k: Kit) {
  const { drum, part, box } = k
  const x = 1.58, z = 6.25
  // Kulibin Heavy-Duty Repair Workbench with electric guitar & open tube amp chassis!
  drum(x, 0.071, z, 0.483, 0.142, dark, 0.38)
  drum(x, 0.431, z, 0.264, 0.713, silver, 0.226)
  for (const y of [0.21, 0.597, 0.711]) drum(x, y, z, 0.287, 0.073, '#fcee09')
  // Flat industrial repair deck & cyber-yellow anti-static mat.
  part(new RoundedBoxGeometry(1.06, 0.14, 1.92, 2, 0.04), armor, x, 0.84, z)
  part(new RoundedBoxGeometry(0.96, 0.03, 1.82, 1, 0.01), '#252a34', x, 0.925, z)
  box(x, 0.942, z, 0.84, 0.008, 1.66, '#fcee09')
  // Detailed Metal Electric Guitar lying on the workbench for repair!
  buildElectricGuitar(suite, x - 0.14, 0.975, z + 0.16, 0.08, 0, 0, '#ff2e97', dark, aqua)
  // Open Guitar Tube Amplifier Chassis beside the guitar with glowing orange vacuum valves.
  const ax = x + 0.24, ay = 1.07, az = z + 0.44
  box(ax, ay, az, 0.38, 0.24, 0.52, '#20242d')
  box(ax - 0.195, ay, az, 0.015, 0.18, 0.46, '#fcee09')
  for (let i = 0; i < 4; i++) {
    const vz = az - 0.15 + i * 0.1
    drum(ax + 0.02, ay + 0.17, vz, 0.026, 0.11, '+#ff9e3d', 0.024, 10)
    drum(ax + 0.02, ay + 0.125, vz, 0.032, 0.024, brass, 0.032, 10)
  }
  box(ax, ay + 0.16, az + 0.18, 0.14, 0.11, 0.12, '#c47843')
  // Side tool rails.
  for (const s of [-1, 1]) {
    const u = x + s * 0.535
    pipe(k, [[u, 0.94, z + 0.75], [u, 0.94, z - 0.75]], 0.026, silver)
  }
  box(x, 0.812, 5.282, 0.51, 0.088, 0.046, dark)
  for (let i = -1; i <= 1; i++) box(x + i * 0.113, 0.812, 5.253, 0.077, 0.032, 0.021, i ? aqua : '+#fcee09')
}

function jelly(parent: T.Group, x: number) {
  const twin = x < 0
  // Alien Portal Artifact & Resonant Coil Assemblies (replacing floating jellyfish).
  const body = mount(parent, twin ? 'Twin spot' : 'Crown jelly', x, 1.48, 7.65)
  const k = kit(body, true)
  const core = twin ? '+#00f5d4' : '+#fcee09'
  const accent = twin ? '+#ff2e97' : '+#ff9e3d'
  k.part(new T.OctahedronGeometry(0.28, 0).scale(0.95, 1.85, 0.95), core, 0, 0.05, 0)
  k.part(new T.TorusGeometry(0.42, 0.026, 10, 32), brass, 0, 0.05, 0, 0.45, 0.35, 0.2)
  k.part(new T.TorusGeometry(0.48, 0.018, 8, 32), accent, 0, 0.05, 0, -0.5, 0.6, 0.4)
  for (const s of [-1, 1]) {
    k.drum(0, s * 0.58, 0, 0.28, 0.12, dark, 0.22, 12)
    k.drum(0, s * 0.5, 0, 0.3, 0.04, '#c47843', 0.3, 16)
    k.drum(0, s * 0.67, 0, 0.14, 0.07, core, 0.08, 10)
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    k.drum(Math.sin(a) * 0.34, 0.05, Math.cos(a) * 0.34, 0.022, 0.98, armor, 0.022, 8)
    k.oval(Math.sin(a) * 0.34, 0.05, Math.cos(a) * 0.34, 0.04, 0.09, 0.04, accent)
  }
  k.finish(true)
  return body
}

function plumbing(k: Kit, x: number, light: string) {
  const s = x < 0 ? 1 : -1
  const u = x + 1.148 * s
  for (const y of [0.194, 2.688]) {
    k.box(x, y, 6.884, 0.423, 0.134, 0.083, dark)
    k.box(x, y, 6.839, 0.324, 0.072, 0.018, light)
    for (const t of [-1, 1]) {
      k.box(x + t * 0.476, y, 7.044, 0.084, 0.354, 0.105, armor, -t * 0.66)
      k.box(x + t * 0.477, y, 7.022, 0.095, 0.076, 0.116, brass, -t * 0.66)
    }
  }
  // Loop up to the ceiling and down through the regulator between the bays.
  pipe(k, [[x, 2.803, 7.537], [x, 3.147, 7.537], [x + 0.21 * s, 3.35, 7.5],
    [u, 3.39, 7.503], [u + 0.165 * s, 3.63, 7.486], [u + 0.165 * s, 4, 7.486]], 0.087, armor)
  for (const y of [2.905, 3.08]) k.drum(x, y, 7.537, 0.112, 0.065, brass, 0.112, 12)
  for (let j = 0; j < 7; j++) {
    k.part(new T.CylinderGeometry(0.093, 0.093, j === 3 ? 0.078 : 0.02, 12),
      j === 3 ? brass : dark, x + s * (0.32 + j * 0.112), 3.39, 7.5, 0, half)
  }
  k.box(u, 1.47, 8.127, 0.387, 2.93, 0.62, dark)
  k.drum(u, 1.578, 7.736, 0.044, 2.602, armor)
  k.box(u, 1.526, 7.745, 0.255, 0.638, 0.255, armor)
  k.drum(u, 1.53, 7.585, 0.071, 0.358, '+#ffc259')
  for (const y of [1.32, 1.74, 2.38, 2.68]) k.drum(u, y, y < 2 ? 7.585 : 7.736, 0.09, 0.073, brass)
  disc(k, u, 2.116, 7.672, 0.184, 0.208, armor)
  disc(k, u, 2.116, 7.556, 0.158, 0.047, dark)
  disc(k, u, 2.116, 7.527, 0.137, 0.018, '+#ffdd98')
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.45
    k.box(u + 0.111 * Math.sin(a), 2.116 + 0.111 * Math.cos(a), 7.512, 0.009, 0.029, 0.009, dark, 0, -a)
  }
  k.box(u + s * 0.028, 2.144, 7.501, 0.016, 0.135, 0.013, '#e05238', 0, -s * 0.771)
  disc(k, u, 2.116, 7.492, 0.024, 0.021, dark)

}

function lamp(parent: T.Group, k: Kit) {
  k.drum(1.58, 3.819, 6.25, 0.293, 0.338, armor, 0.406)
  k.drum(1.58, 3.655, 6.25, 0.206, 0.122, dark)
  k.box(1.958, 3.403, 6.25, 0.937, 0.117, 0.144, silver, 0, -0.562)
  k.box(2.121, 3.035, 6.25, 0.528, 0.096, 0.125, silver, 0, 0.589)
  for (const [x, y] of [[1.58, 3.643], [2.351, 3.16], [1.907, 2.891]]) {
    disc(k, x, y, 6.25, 0.12, 0.215, armor)
    disc(k, x, y, 6.25, 0.076, 0.23, brass, 10)
  }
  pipe(k, [[1.414, 3.716, 6.251], [1.436, 3.425, 6.237], [1.825, 3.219, 6.26],
    [1.764, 3.06, 6.25], [1.867, 2.803, 6.25]], 0.025, dark)
  const head = mount(parent, 'Operating lamp', 1.907, 2.705, 6.25)
  head.rotation.set(0.39, 0, -0.26)
  const lens = kit(head)
  lens.drum(0, 0.14, 0, 0.24, 0.155, armor, 0.134)
  lens.drum(0, 0, 0, 0.64, 0.212, silver, 0.492, 40)
  lens.drum(0, -0.119, 0, 0.65, 0.057, armor, 0.65, 40)
  lens.drum(0, -0.153, 0, 0.593, 0.025, dark, 0.596, 40)
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3
    const u = 0.396 * Math.sin(a), v = 0.396 * Math.cos(a)
    lens.drum(u, -0.171, v, 0.163, 0.03, silver)
    lens.drum(u, -0.191, v, 0.138, 0.021, '+#fffdd1')
  }
  lens.drum(0, -0.176, 0, 0.165, 0.058, aqua)
  for (const s of [-1, 1]) {
    pipe(lens, [[0.56 * s, -0.057, 0], [0.711 * s, -0.09, 0], [0.751 * s, -0.228, 0],
      [0.751 * s, -0.36, 0]], 0.028, armor)
    lens.drum(0.751 * s, -0.323, 0, 0.044, 0.216, brass)
    for (const y of [-0.411, -0.236]) lens.drum(0.751 * s, y, 0, 0.047, 0.017, dark)
  }
  lens.finish(true)
}

function bedside(parent: T.Group) {
  const vitals = mount(parent, 'Bedside monitor', 0.774, 1.497, 6.968, Math.PI - 0.25)
  const k = kit(vitals)
  // A folding support runs from the right rail to the back of the monitor.
  k.box(-0.109, 0, -0.225, 0.317, 0.078, 0.081, armor)
  k.box(-0.269, -0.327, -0.183, 0.057, 0.663, 0.069, silver, 0, 0, -0.136)
  k.box(-0.269, -0.648, 0.148, 0.057, 0.089, 0.614, armor)
  for (const [y, z] of [[0, -0.225], [-0.648, -0.14]]) {
    disc(k, -0.269, y, z, 0.078, 0.112, dark)
    disc(k, -0.269, y, z + 0.062, 0.052, 0.018, brass, 8)
  }
  k.part(new RoundedBoxGeometry(0.856, 0.644, 0.318, 2, 0.063), silver, 0, 0, 0)
  k.part(new RoundedBoxGeometry(0.574, 0.396, 0.081, 2, 0.039), dark, -0.081, 0.065, 0.15)
  k.box(-0.081, 0.065, 0.193, 0.504, 0.322, 0.016, '+#143940')
  for (let i = -2; i <= 2; i++)
    k.box(-0.081 + i * 0.093, 0.065, 0.203, 0.004, 0.301, 0.003, '+#265558')
  const trace = mount(vitals, 'Pulse trace', -0.081, 0.065, 0.208)
  const signal = kit(trace)
  const wave = [[-0.236, 0], [-0.17, 0], [-0.131, 0.047], [-0.106, -0.006], [-0.072, 0],
    [-0.043, 0.121], [-0.021, -0.086], [0.008, 0], [0.083, 0], [0.127, 0.037], [0.16, 0], [0.231, 0]]
  for (let i = 1; i < wave.length; i++) {
    const [x, y] = wave[i], [u, v] = wave[i - 1]
    signal.box((x + u) / 2, (y + v) / 2, 0, Math.hypot(x - u, y - v) + 0.006,
      0.011, 0.005, aqua, 0, Math.atan2(y - v, x - u))
  }
  signal.finish()
  const pulse = new T.Mesh(new T.BoxGeometry(0.008, 0.268, 0.004), new T.MeshBasicMaterial({ color: '#b5fa95' }))
  trace.add(pulse)
  for (const [i, color] of ['#cb8059', '#63578a', '#ad6773'].entries()) {
    const u = -0.293 + i * 0.119
    disc(k, u, -0.221, 0.171, 0.045, 0.048, dark)
    disc(k, u, -0.221, 0.21, 0.031, 0.059, brass)
    pipe(k, [[u, -0.221, 0.223], [u, -0.31, 0.333], [u + 0.123, -0.657 - i * 0.087, 0.279],
      [0.157 + i * 0.119, -0.759 - i * 0.115, 0.214], [0.457, -0.316, 0.11], [0.398, -0.156, 0.063]], 0.017, color)
  }
  for (const i of [-1, 1]) knob(k, 0.297, 0.048 + i * 0.096, 0.176, 0.063, -i * 1.12)
  for (let i = 0; i < 3; i++)
    k.box(0.117 + i * 0.092, -0.213, 0.167, 0.073, 0.048, 0.041, i ? aqua : '+#ffc165')
  k.finish(true)
  return pulse
}

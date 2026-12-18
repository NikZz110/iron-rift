import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { kit, mount, pipe, type Kit } from './lab-kit'

const dark = '#161a22'
const graphite = '#252a34'
const steel = '#454e60'
const chrome = '#9da8ba'
const copper = '#c47843'
const yellow = '#fcee09'
const teal = '+#00f5d4'
const magenta = '+#ff2e97'
const amber = '+#ff9e3d'
const yellowLit = '+#fcee09'
const half = Math.PI / 2

/**
 * Unmistakable procedural metal electric guitar (body, neck with frets,
 * headstock with 6 tuning pegs, pickups, bridge, knobs).
 * Origin is at the center of the body, guitar lies flat in XZ (face +Y, neck toward -Z)
 * when unrotated, or stands upright when pitch = -PI/2.
 */
export function buildElectricGuitar(
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  yaw = 0,
  pitch = 0,
  roll = 0,
  bodyColor = '#fcee09',
  accentColor = '#161a22',
  pickupGlow = teal,
) {
  const g = mount(parent, 'Electric guitar', x, y, z, yaw)
  g.rotation.set(pitch, yaw, roll, 'YXZ')
  const k = kit(g)
  const { box, drum } = k

  // Sculpted double-cutaway / Explorer-inspired metal body.
  box(0, 0, 0.04, 0.34, 0.048, 0.44, bodyColor)
  box(-0.11, 0, 0.14, 0.18, 0.048, 0.28, bodyColor, 0.24)
  box(0.11, 0, 0.12, 0.17, 0.048, 0.24, bodyColor, -0.22)
  // Upper/lower horns
  box(-0.12, 0, -0.17, 0.09, 0.046, 0.16, bodyColor, 0.28)
  box(0.11, 0, -0.15, 0.085, 0.046, 0.14, bodyColor, -0.32)
  // Beveled dark pickguard + neon trim stripe
  box(0.03, 0.026, 0.02, 0.22, 0.008, 0.3, accentColor)
  box(-0.13, 0.026, 0.05, 0.02, 0.008, 0.32, pickupGlow)

  // Long neck + dark rosewood/ebony fretboard
  box(0, 0.006, -0.49, 0.062, 0.028, 0.66, '#8f623d')
  box(0, 0.022, -0.48, 0.056, 0.01, 0.64, '#1b1e26')
  // 14 visible silver frets
  for (let i = 0; i < 14; i++) {
    const fz = -0.18 - i * 0.042
    box(0, 0.029, fz, 0.056, 0.004, 0.004, chrome)
  }
  // Angled sharp metal headstock + 6 chrome tuning pegs
  box(-0.018, 0.008, -0.9, 0.115, 0.024, 0.21, bodyColor, 0.22)
  box(-0.018, 0.022, -0.9, 0.08, 0.006, 0.17, accentColor, 0.22)
  for (let i = 0; i < 6; i++) {
    const tz = -0.82 - i * 0.029
    drum(-0.075 - i * 0.005, 0.016, tz, 0.008, 0.028, chrome, 0.008, 8)
    box(-0.092 - i * 0.005, 0.014, tz, 0.024, 0.016, 0.01, chrome)
  }

  // Two humbucker pickups + metallic bridge + tailpiece + 6 strings
  for (const pz of [-0.08, 0.05]) {
    box(0, 0.034, pz, 0.11, 0.018, 0.048, dark)
    box(0, 0.044, pz, 0.095, 0.006, 0.012, pickupGlow)
    box(0, 0.044, pz + 0.014, 0.095, 0.006, 0.01, chrome)
  }
  box(0, 0.036, 0.15, 0.12, 0.02, 0.036, chrome)
  box(0, 0.033, 0.21, 0.11, 0.014, 0.022, chrome)
  for (let i = -2.5; i <= 2.5; i++) {
    box(i * 0.009, 0.038, -0.34, 0.002, 0.002, 1.0, '#d8e0ec')
  }
  // Volume/tone knobs & jack plate
  for (const [kx, kz] of [[0.09, 0.12], [0.115, 0.18], [0.07, 0.22]]) {
    drum(kx, 0.036, kz, 0.016, 0.022, chrome, 0.015, 10)
    drum(kx, 0.049, kz, 0.012, 0.004, yellowLit, 0.012, 10)
  }
  k.finish(true)
  return g
}

/**
 * A-frame steel floor stand holding 2 distinct full-size electric guitars.
 */
export function buildGuitarStand(parent: T.Group, x: number, y: number, z: number, yaw = 0) {
  const stand = mount(parent, 'Guitar stand', x, y, z, yaw)
  const k = kit(stand)
  const { box, drum } = k
  // Base tubular rack
  for (const sx of [-0.46, 0.46]) {
    box(sx, 0.035, 0, 0.042, 0.042, 0.54, dark)
    box(sx, 0.38, -0.22, 0.038, 0.72, 0.038, graphite)
    drum(sx, 0.035, 0.27, 0.028, 0.05, yellow, 0.028, 10)
    drum(sx, 0.035, -0.27, 0.028, 0.05, yellow, 0.028, 10)
  }
  box(0, 0.055, 0.16, 0.94, 0.034, 0.038, steel)
  box(0, 0.055, -0.18, 0.94, 0.034, 0.038, steel)
  box(0, 0.72, -0.22, 0.96, 0.04, 0.05, dark)
  // Padded neck cradles
  for (const gx of [-0.23, 0.23]) {
    box(gx, 0.72, -0.17, 0.08, 0.045, 0.09, yellow)
  }
  k.finish(true)

  // Guitar 1: Cyber-Yellow & Graphite with neon-turquoise pickups
  buildElectricGuitar(stand, -0.23, 0.34, 0.03, 0.12, -1.36, 0, yellow, dark, teal)
  // Guitar 2: Neon-Magenta & Graphite with cyber-yellow pickups
  buildElectricGuitar(stand, 0.23, 0.34, 0.03, -0.14, -1.36, 0, '#ff2e97', dark, yellowLit)
  return stand
}

/**
 * Full-size Marshall-style guitar amp stack (4x12 speaker cabinet + amp head
 * with glowing LEDs, brass equalizer knobs & coiled guitar cable).
 */
export function buildGuitarAmpStack(parent: T.Group, x: number, y: number, z: number, yaw = 0, scale = 1) {
  const rig = mount(parent, 'Guitar amp stack', x, y, z, yaw)
  rig.scale.setScalar(scale)
  const k = kit(rig)
  const { box, drum, part } = k

  // Heavy 4x12 Speaker Cabinet (1.06m wide x 1.06m tall x 0.48m deep)
  part(new RoundedBoxGeometry(1.06, 1.06, 0.48, 2, 0.035), dark, 0, 0.56, 0)
  // Rubber feet
  for (const sx of [-0.44, 0.44]) for (const sz of [-0.18, 0.18])
    drum(sx, 0.025, sz, 0.045, 0.05, graphite, 0.04, 10)
  // Cyber-yellow front piping & recessed speaker cloth
  box(0, 0.56, 0.236, 0.98, 0.98, 0.02, yellow)
  box(0, 0.56, 0.244, 0.92, 0.92, 0.018, '#1e222b')
  // 4 big 12-inch speaker cones visible through grille
  for (const sx of [-0.23, 0.23]) for (const sy of [0.33, 0.79]) {
    part(new T.CylinderGeometry(0.19, 0.19, 0.016, 24), '#2c3342', sx, sy, 0.252, 0, 0, half)
    part(new T.CylinderGeometry(0.15, 0.06, 0.018, 20), '#151922', sx, sy, 0.257, 0, 0, half)
    part(new T.CylinderGeometry(0.055, 0.055, 0.012, 16), '#3b4558', sx, sy, 0.264, 0, 0, half)
    part(new T.TorusGeometry(0.185, 0.008, 6, 24), sx * sy > 0 ? teal : yellowLit, sx, sy, 0.26)
  }
  // Chrome corner protectors & side carry handles
  for (const sx of [-0.52, 0.52]) {
    for (const sy of [0.06, 1.06]) box(sx, sy, 0.22, 0.06, 0.06, 0.06, chrome)
    box(sx, 0.56, 0, 0.03, 0.18, 0.14, steel)
  }
  // Center logo bar
  box(0, 0.56, 0.264, 0.34, 0.072, 0.018, dark)
  box(0, 0.56, 0.274, 0.3, 0.034, 0.008, yellowLit)

  // Tube Amplifier Head sitting on top of the cabinet (1.02m x 0.38m x 0.42m)
  part(new RoundedBoxGeometry(1.02, 0.38, 0.42, 2, 0.03), graphite, 0, 1.29, -0.02)
  box(0, 1.29, 0.188, 0.96, 0.32, 0.018, yellow)
  // Upper mesh vent showing glowing orange vacuum tubes inside!
  box(0, 1.36, 0.195, 0.9, 0.14, 0.016, '#14171f')
  for (let i = 0; i < 4; i++) {
    drum(-0.27 + i * 0.18, 1.36, 0.17, 0.026, 0.1, amber, 0.022, 10)
  }
  // Lower gold/brass faceplate with 8 EQ knobs, glowing power LED & input jack
  box(0, 1.21, 0.198, 0.92, 0.125, 0.016, '#c89742')
  for (let i = 0; i < 8; i++) {
    const kx = -0.35 + i * 0.085
    part(new T.CylinderGeometry(0.024, 0.026, 0.032, 14), dark, kx, 1.21, 0.218, 0, 0, half)
    part(new T.CylinderGeometry(0.016, 0.016, 0.036, 12), chrome, kx, 1.21, 0.222, 0, 0, half)
  }
  // Glowing power indicator & switches
  box(0.37, 1.225, 0.214, 0.036, 0.036, 0.018, magenta)
  box(0.31, 1.21, 0.214, 0.022, 0.044, 0.018, teal)
  // Top carry handle
  box(0, 1.505, -0.02, 0.28, 0.03, 0.045, dark)
  for (const sx of [-0.14, 0.14]) box(sx, 1.49, -0.02, 0.04, 0.03, 0.055, chrome)
  // Thick turquoise coiled guitar cable plugged into front jack and looping down to floor
  pipe(k, [
    [-0.41, 1.21, 0.22], [-0.46, 1.18, 0.32], [-0.56, 0.85, 0.34],
    [-0.58, 0.35, 0.36], [-0.45, 0.04, 0.42], [-0.22, 0.025, 0.48],
  ], 0.016, '#00f5d4')
  k.finish(true)
  return rig
}

/**
 * Unmistakable Drum Kit under repair: bass kick drum with hoops/lugs & pedal,
 * snare drum on chrome tripod stand, crossed drumsticks, floor tom, and tall
 * cymbal stand with golden-yellow crash cymbal.
 */
export function buildDrumKitRepair(parent: T.Group, x: number, y: number, z: number, yaw = 0) {
  const kitGroup = mount(parent, 'Drum kit repair zone', x, y, z, yaw)
  const k = kit(kitGroup)
  const { box, drum, part } = k

  // Cyber-yellow/graphite drum riser rug/mat
  box(0, 0.02, 0, 1.92, 0.04, 1.38, graphite)
  box(0, 0.042, 0, 1.84, 0.008, 1.3, yellow)
  box(0, 0.047, 0, 1.74, 0.006, 1.2, '#1c202a')

  // 1. BIG BASS KICK DRUM (diameter 0.72m, horizontal cylinder)
  const kx = 0.02, ky = 0.42, kz = -0.14
  part(new T.CylinderGeometry(0.36, 0.36, 0.56, 32), '#1b202b', kx, ky, kz, 0, 0, half)
  // Front & rear drumheads (white/cream & neon ring)
  part(new T.CylinderGeometry(0.34, 0.34, 0.58, 32), '#e8e2cc', kx, ky, kz, 0, 0, half)
  part(new T.CylinderGeometry(0.362, 0.362, 0.52, 32), '#232936', kx, ky, kz, 0, 0, half)
  // Cyber-yellow wood hoops & chrome tension lugs
  for (const dz of [-0.27, 0.27]) {
    part(new T.TorusGeometry(0.365, 0.022, 8, 32), yellow, kx, ky, kz + dz)
  }
  // Resonant port hole & glowing cyber-yellow Iron M1LF band stripe on front head
  part(new T.CylinderGeometry(0.085, 0.085, 0.02, 20), dark, kx + 0.14, ky - 0.1, kz + 0.295, 0, 0, half)
  box(kx, ky + 0.08, kz + 0.296, 0.44, 0.08, 0.012, magenta)
  box(kx, ky + 0.08, kz + 0.303, 0.36, 0.036, 0.008, yellowLit)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    drum(kx + Math.sin(a) * 0.375, ky + Math.cos(a) * 0.375, kz, 0.018, 0.44, chrome, 0.018, 8)
  }
  // Kick drum spur legs & beater pedal
  for (const s of [-1, 1]) {
    box(kx + s * 0.38, 0.2, kz + 0.12, 0.026, 0.38, 0.026, chrome, 0, s * 0.42)
  }
  box(kx, 0.07, kz - 0.38, 0.13, 0.024, 0.28, steel, 0, 0, -0.22)
  drum(kx, 0.24, kz - 0.32, 0.01, 0.3, chrome, 0.01, 8)
  drum(kx, 0.39, kz - 0.32, 0.035, 0.04, '#f0eee4', 0.035, 12)

  // 2. SNARE DRUM ON CHROME TRIPOD STAND (left front)
  const sx = -0.56, sz = 0.24
  drum(sx, 0.38, sz, 0.018, 0.7, chrome, 0.018, 10)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.4
    box(sx + Math.sin(a) * 0.15, 0.14, sz + Math.cos(a) * 0.15, 0.02, 0.34, 0.02, chrome, a, 0, 0.75)
  }
  drum(sx, 0.78, sz, 0.21, 0.14, '#2a3140', 0.21, 24)
  drum(sx, 0.855, sz, 0.202, 0.015, '#f0ead6', 0.202, 24)
  part(new T.TorusGeometry(0.212, 0.014, 6, 24), chrome, sx, 0.855, sz, 0, 0, half)
  part(new T.TorusGeometry(0.212, 0.014, 6, 24), chrome, sx, 0.71, sz, 0, 0, half)
  // Crossed wooden drumsticks resting on the snare head!
  part(new T.CylinderGeometry(0.008, 0.011, 0.42, 8), '#e2b774', sx - 0.02, 0.875, sz, 0.45, half)
  part(new T.CylinderGeometry(0.008, 0.011, 0.42, 8), '#e2b774', sx + 0.03, 0.892, sz + 0.02, -0.52, half)

  // 3. FLOOR TOM (right side)
  const fx = 0.58, fz = 0.14
  drum(fx, 0.46, fz, 0.23, 0.44, '#1b202b', 0.23, 24)
  drum(fx, 0.685, fz, 0.22, 0.015, '#eee7d2', 0.22, 24)
  part(new T.TorusGeometry(0.232, 0.015, 6, 24), teal, fx, 0.685, fz, 0, 0, half)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3
    drum(fx + Math.sin(a) * 0.24, 0.26, fz + Math.cos(a) * 0.24, 0.012, 0.46, chrome, 0.012, 8)
  }

  // 4. TALL CYMBAL STAND WITH GOLDEN-YELLOW CRASH CYMBAL
  const cx = -0.62, cz = -0.3
  drum(cx, 0.78, cz, 0.016, 1.48, chrome, 0.016, 10)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3
    box(cx + Math.sin(a) * 0.18, 0.17, cz + Math.cos(a) * 0.18, 0.02, 0.42, 0.02, chrome, a, 0, 0.72)
  }
  // Tilted brass/cyber-yellow crash cymbal
  const cym = mount(kitGroup, 'Crash cymbal', cx, 1.53, cz)
  cym.rotation.set(0.24, 0, -0.18)
  const ck = kit(cym)
  ck.drum(0, 0, 0, 0.31, 0.012, '#f5c731', 0.29, 32)
  ck.drum(0, 0.014, 0, 0.08, 0.024, '#ffd94a', 0.04, 20)
  ck.drum(0, 0.032, 0, 0.016, 0.026, chrome, 0.016, 8)
  ck.finish(true)

  // Second cymbal (ride) on right back
  const rx = 0.64, rz = -0.32
  drum(rx, 0.68, rz, 0.016, 1.28, chrome, 0.016, 10)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.5
    box(rx + Math.sin(a) * 0.17, 0.16, rz + Math.cos(a) * 0.17, 0.02, 0.38, 0.02, chrome, a, 0, 0.72)
  }
  const ride = mount(kitGroup, 'Ride cymbal', rx, 1.33, rz)
  ride.rotation.set(0.18, 0, 0.22)
  const rk = kit(ride)
  rk.drum(0, 0, 0, 0.28, 0.012, '#e6b82e', 0.26, 32)
  rk.drum(0, 0.014, 0, 0.075, 0.022, '#ffd94a', 0.035, 20)
  rk.finish(true)

  k.finish(true)
  return kitGroup
}

/**
 * Kulibin workbench electronics props: soldering station, yellow digital
 * multimeter, guitar stompbox effect pedals, PCB boards, and alien energy cells.
 */
export function buildWorkbenchElectronics(k: Kit, baseY: number) {
  const { box, drum, part } = k

  // 1. Soldering Station with digital LED readout + iron cradle (left-center of bench)
  const sx = -2.25, sz = 0.56
  box(sx, baseY + 0.075, sz, 0.28, 0.15, 0.22, graphite)
  box(sx, baseY + 0.155, sz, 0.26, 0.018, 0.2, yellow)
  box(sx - 0.04, baseY + 0.085, sz + 0.114, 0.12, 0.055, 0.008, '+#0d1a24')
  box(sx - 0.04, baseY + 0.085, sz + 0.12, 0.085, 0.024, 0.004, teal)
  part(new T.CylinderGeometry(0.024, 0.026, 0.024, 12), chrome, sx + 0.08, baseY + 0.075, sz + 0.122, 0, 0, half)
  // Soldering iron resting on coiled brass holder
  box(sx + 0.22, baseY + 0.02, sz + 0.04, 0.14, 0.03, 0.16, dark)
  pipe(k, [[sx + 0.14, baseY + 0.06, sz + 0.08], [sx + 0.22, baseY + 0.14, sz + 0.02], [sx + 0.3, baseY + 0.19, sz - 0.03]], 0.014, yellow)
  pipe(k, [[sx + 0.28, baseY + 0.175, sz - 0.02], [sx + 0.37, baseY + 0.225, sz - 0.07]], 0.006, amber)
  // Solder wire spool beside station
  drum(sx - 0.22, baseY + 0.045, sz + 0.06, 0.058, 0.09, chrome, 0.058, 16)
  drum(sx - 0.22, baseY + 0.045, sz + 0.06, 0.062, 0.014, '#00b4d8', 0.062, 16)

  // 2. Yellow Digital Multimeter with rotary dial & red/black probes
  const mx = -1.38, mz = 0.62
  box(mx, baseY + 0.025, mz, 0.16, 0.048, 0.24, yellow, -0.18)
  box(mx - 0.01, baseY + 0.051, mz - 0.055, 0.12, 0.008, 0.075, '+#16302a', -0.18)
  box(mx - 0.01, baseY + 0.056, mz - 0.055, 0.09, 0.004, 0.03, teal, -0.18)
  drum(mx + 0.01, baseY + 0.055, mz + 0.035, 0.042, 0.016, dark, 0.042, 14)
  pipe(k, [[mx - 0.03, baseY + 0.04, mz + 0.12], [mx - 0.14, baseY + 0.02, mz + 0.18], [mx - 0.24, baseY + 0.015, mz + 0.06]], 0.007, '#ff2e55')
  pipe(k, [[mx + 0.04, baseY + 0.04, mz + 0.12], [mx + 0.18, baseY + 0.02, mz + 0.15], [mx + 0.24, baseY + 0.02, mz + 0.02]], 0.007, dark)

  // 3. Three Guitar Stompbox Effect Pedals (Turquoise, Magenta, Cyber-Yellow) wired together!
  const pedals: [number, string, string][] = [
    [1.35, '#00c4ad', yellowLit],
    [1.62, '#d9267d', teal],
    [1.89, '#f5c714', magenta],
  ]
  for (const [px, body, led] of pedals) {
    box(px, baseY + 0.032, 0.64, 0.16, 0.058, 0.22, body)
    box(px, baseY + 0.063, 0.69, 0.13, 0.01, 0.08, dark)
    drum(px, baseY + 0.072, 0.69, 0.018, 0.022, chrome, 0.018, 10)
    for (let j = -1; j <= 1; j++) {
      drum(px + j * 0.044, baseY + 0.068, 0.57, 0.015, 0.02, dark, 0.015, 10)
    }
    drum(px, baseY + 0.064, 0.62, 0.008, 0.008, led, 0.008, 8)
  }
  pipe(k, [[1.43, baseY + 0.035, 0.64], [1.485, baseY + 0.045, 0.58], [1.54, baseY + 0.035, 0.64]], 0.009, dark)
  pipe(k, [[1.7, baseY + 0.035, 0.64], [1.755, baseY + 0.045, 0.58], [1.81, baseY + 0.035, 0.64]], 0.009, dark)

  // 4. Two Alien Portal Energy Cells in Armored Containment Cases (left end of bench)
  for (const [i, ex] of [-3.95, -3.55].entries()) {
    box(ex, baseY + 0.14, 0.58, 0.24, 0.28, 0.24, graphite)
    box(ex, baseY + 0.285, 0.58, 0.26, 0.028, 0.26, yellow)
    box(ex, baseY + 0.015, 0.58, 0.26, 0.028, 0.26, dark)
    drum(ex, baseY + 0.14, 0.58, 0.075, 0.22, i === 0 ? teal : magenta, 0.075, 12)
    for (const sx of [-0.105, 0.105]) box(ex + sx, baseY + 0.14, 0.69, 0.028, 0.26, 0.028, copper)
  }

  // 5. Green PCB Circuit Boards with capacitors & microchips near center-right
  for (const [i, bx] of [0.72, 1.02].entries()) {
    box(bx, baseY + 0.014, 0.58, 0.24, 0.014, 0.2, '#1a5e44', i ? 0.12 : -0.08)
    box(bx - 0.04, baseY + 0.026, 0.56, 0.06, 0.014, 0.06, dark)
    for (let c = 0; c < 3; c++) {
      drum(bx + 0.05, baseY + 0.035, 0.52 + c * 0.055, 0.014, 0.036, c % 2 ? yellow : copper, 0.014, 10)
    }
  }
}

/**
 * Heavy touring flight case (road case with aluminum corners & cyber-yellow latches).
 */
export function buildFlightCase(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  yaw = 0,
  stripeColor = yellow,
) {
  const { box } = k
  box(x, y + h / 2, z, w, h, d, graphite, yaw)
  // Lid seam + neon/yellow accent stripe
  box(x, y + h * 0.72, z, w + 0.012, 0.026, d + 0.012, stripeColor, yaw)
  // Aluminum edge framing on top & bottom
  box(x, y + h - 0.018, z, w + 0.018, 0.036, d + 0.018, chrome, yaw)
  box(x, y + 0.018, z, w + 0.018, 0.036, d + 0.018, chrome, yaw)
  // Two cyber-yellow butterfly latches on front face
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  for (const s of [-1, 1]) {
    const u = s * w * 0.28, v = d / 2 + 0.012
    box(x + u * cos + v * sin, y + h * 0.72, z - u * sin + v * cos, 0.065, 0.075, 0.024, dark, yaw)
    box(x + u * cos + (v + 0.01) * sin, y + h * 0.72, z - u * sin + (v + 0.01) * cos, 0.042, 0.042, 0.014, yellow, yaw)
  }
}

/**
 * Compact guitar combo amp / speaker cab for shelves and storage racks.
 */
export function buildShelfAmp(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  yaw = 0,
  accent = yellow,
) {
  const { box } = k
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  box(x, y + h / 2, z, w, h, d, dark, yaw)
  const front = d / 2 + 0.008
  box(x + front * sin, y + h * 0.44, z + front * cos, w * 0.88, h * 0.68, 0.016, '#232936', yaw)
  box(x + (front + 0.006) * sin, y + h * 0.84, z + (front + 0.006) * cos, w * 0.88, h * 0.16, 0.016, accent, yaw)
  // Glowing power LED
  const lx = w * 0.34
  box(x + lx * cos + (front + 0.014) * sin, y + h * 0.84, z - lx * sin + (front + 0.014) * cos, 0.024, 0.024, 0.012, teal, yaw)
}

/**
 * Armored alien crystal containment crate (for shelves & artifact bays).
 */
export function buildCrystalBox(
  k: Kit,
  x: number,
  y: number,
  z: number,
  size: number,
  yaw = 0,
  glow: string = teal,
) {
  const { box, drum, part } = k
  box(x, y + size * 0.12, z, size, size * 0.24, size * 0.85, dark, yaw)
  box(x, y + size * 0.96, z, size, size * 0.16, size * 0.85, graphite, yaw)
  box(x, y + size * 0.96, z, size * 0.86, size * 0.06, size * 0.88, yellow, yaw)
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  for (const sx of [-0.42, 0.42]) for (const sz of [-0.34, 0.34]) {
    const u = sx * size, v = sz * size
    drum(x + u * cos + v * sin, y + size * 0.56, z - u * sin + v * cos, size * 0.045, size * 0.72, copper, size * 0.045, 8)
  }
  part(new T.OctahedronGeometry(size * 0.24, 0).scale(0.85, 1.5, 0.85), glow, x, y + size * 0.56, z, yaw + 0.4)
  part(new T.TorusGeometry(size * 0.3, size * 0.024, 6, 20), yellowLit, x, y + size * 0.56, z, yaw, 0, half)
}

/**
 * Coiled heavy cable spool (for storage shelves & repair zones).
 */
export function buildCableSpool(k: Kit, x: number, y: number, z: number, radius: number, color = copper) {
  const { drum } = k
  drum(x, y + 0.02, z, radius, 0.032, dark, radius, 16)
  drum(x, y + radius * 0.72, z, radius * 0.78, radius * 1.1, color, radius * 0.78, 16)
  drum(x, y + radius * 1.32, z, radius, 0.032, graphite, radius, 16)
  drum(x, y + radius * 1.35, z, radius * 0.35, 0.02, yellow, radius * 0.35, 10)
}

/**
 * Prototype Cyberpunk Energy / Portal Rifle mounted on a display stand.
 */
export function buildEnergyWeaponStand(k: Kit, x: number, y: number, z: number, yaw = 0, scale = 1) {
  const { box, drum, part } = k
  const s = scale
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  const pt = (u: number, v: number, w: number): [number, number, number] => [
    x + (u * cos + w * sin) * s,
    y + v * s,
    z + (-u * sin + w * cos) * s,
  ]
  // Pedestal base & twin cradles
  box(...pt(0, 0.04, 0), 0.58 * s, 0.08 * s, 0.24 * s, dark, yaw)
  box(...pt(0, 0.085, 0), 0.54 * s, 0.02 * s, 0.22 * s, yellow, yaw)
  for (const u of [-0.18, 0.18]) {
    box(...pt(u, 0.2, 0), 0.04 * s, 0.24 * s, 0.06 * s, steel, yaw)
  }
  // Rifle chassis, stock, glowing plasma rail barrel & magazine cell
  box(...pt(-0.04, 0.36, 0), 0.56 * s, 0.13 * s, 0.095 * s, graphite, yaw)
  box(...pt(-0.28, 0.33, 0), 0.22 * s, 0.15 * s, 0.08 * s, dark, yaw)
  box(...pt(0.26, 0.38, 0), 0.36 * s, 0.075 * s, 0.075 * s, steel, yaw)
  box(...pt(0.24, 0.40, 0), 0.38 * s, 0.026 * s, 0.09 * s, teal, yaw)
  // Twin glowing muzzle emitter rings
  for (const u of [0.34, 0.42]) {
    part(new T.TorusGeometry(0.055 * s, 0.012 * s, 6, 16), yellowLit, ...pt(u, 0.38, 0), yaw + half)
  }
  // Angled energy magazine & grip
  box(...pt(0.04, 0.24, 0), 0.085 * s, 0.14 * s, 0.065 * s, magenta, yaw, 0.22)
  box(...pt(-0.14, 0.25, 0), 0.065 * s, 0.13 * s, 0.065 * s, dark, yaw, -0.28)
  // Top optic rail
  drum(...pt(-0.02, 0.47, 0), 0.032 * s, 0.22 * s, chrome, 0.032 * s, 10)
}

/**
 * Audio / Server Rack Unit with equalizer LED meters & patch jacks.
 */
export function buildAudioServerUnit(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) {
  const { box } = k
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  box(x, y + h / 2, z, w, h, d, graphite, yaw)
  const front = d / 2 + 0.008
  const tiers = Math.max(2, Math.floor(h / 0.16))
  for (let i = 0; i < tiers; i++) {
    const ty = y + (i + 0.5) * (h / tiers)
    box(x + front * sin, ty, z + front * cos, w * 0.92, h / tiers - 0.025, 0.014, dark, yaw)
    // Colored LED VU meter strip
    const led = i % 3 === 0 ? teal : i % 3 === 1 ? yellowLit : magenta
    const u = -w * 0.14
    box(x + u * cos + (front + 0.01) * sin, ty, z - u * sin + (front + 0.01) * cos, w * 0.46, 0.022, 0.008, led, yaw)
    // Two rack knobs on right
    for (const ku of [w * 0.24, w * 0.34]) {
      box(x + ku * cos + (front + 0.012) * sin, ty, z - ku * sin + (front + 0.012) * cos, 0.036, 0.036, 0.02, chrome, yaw)
    }
  }
}

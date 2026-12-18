import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { aerate, kit, mount, pipe, vessel, type Kit } from './lab-kit'
import { toolRack } from './lab-tools'
import { fieldBook, type FieldBook } from './lab-notes'
import { diagnostics, hose, trolley } from './lab-hardware'
import { recovery } from './lab-recovery'
import { scanner } from './lab-scanner'
import { disc, separator } from './lab-instruments'
import { powerSupply, specimenBank } from './lab-bench'
import {
  buildAudioServerUnit,
  buildCableSpool,
  buildCrystalBox,
  buildElectricGuitar,
  buildFlightCase,
  buildGuitarAmpStack,
  buildGuitarStand,
  buildShelfAmp,
  buildWorkbenchElectronics,
} from './kulibin-props'
import type { LabActions } from './lab-actions'
import { analyzer } from './underground-plan'

const dark = '#181c24', armor = '#2b313e', silver = '#8590a3', aqua = '+#00f5d4'
const gold = '+#fcee09', half = Math.PI / 2

function cabinets(parent: T.Group, yellow: boolean, book: FieldBook) {
  if (yellow) {
    // Replace the old east-wall reagent cabinet with the Iron M1LF Amp Stack & 2-Guitar Stand!
    const bay = mount(parent, 'Reagents', 6.92, 0, 3.55, -half)
    const k = kit(bay)
    // Back frame + overhead road-case shelf with cyber-yellow LED rail
    k.box(0, 1.46, 0.08, 2.48, 2.86, 0.14, dark)
    k.box(0, 2.12, 0.44, 2.46, 0.08, 0.78, armor)
    k.box(0, 2.08, 0.82, 2.42, 0.03, 0.025, gold)
    k.box(0, 2.84, 0.44, 2.48, 0.1, 0.8, armor)
    buildFlightCase(k, -0.62, 2.16, 0.46, 0.92, 0.44, 0.56, 0, '#fcee09')
    buildFlightCase(k, 0.52, 2.16, 0.46, 0.84, 0.36, 0.54, 0.08, '#00f5d4')
    buildCableSpool(k, 1.05, 2.16, 0.44, 0.16, '#c47843')
    k.finish(true)
    // Giant Marshall-style Guitar Full-Stack Amp on left half + 2-Guitar Floor Stand on right half!
    buildGuitarAmpStack(bay, -0.58, 0, 0.48, 0.08, 1.0)
    buildGuitarStand(bay, 0.62, 0, 0.5, -0.1)
    return
  }

  const group = mount(parent, 'Cold storage', -3, 0, 0.3, half)
  const k = kit(group)
  const { box, part } = k
  const w = 2.7
  book.sketch(group, 0, -0.038, 1.594, 0.929, 0.435, -0.084)
  for (const x of [-1.35, 1.35]) {
    const width = w - 0.31
    const light = '+#00f5d4'
    box(x, 1.55, 0.091, w - 0.04, 2.37, 0.166, '#1f2530')
    for (const s of [-1, 1]) {
      box(x + s * (w / 2 - 0.068), 1.51, 0.409, 0.132, 2.516, 0.817, armor)
      part(new RoundedBoxGeometry(w - 0.012, s < 0 ? 0.421 : 0.216, 0.813, 2, 0.038),
        armor, x, s < 0 ? 0.211 : 2.775, 0.404)
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.431 + i * 0.559
      box(x, y, 0.485, width + 0.076, 0.036, 0.632, '#3d4859')
      box(x, y - 0.015, 0.801, width, 0.019, 0.015, i % 2 ? gold : light)
      samples(k, x, y + 0.019, width, i)
      if (i === 0) continue
      const u = x + (i % 2 ? -0.59 : 0.67)
      box(u, y - 0.016, 0.826, 0.264, 0.091, 0.034, dark)
      book.tag(group, (i + (x > 0 ? 2 : 0)) % 8, u, y - 0.014, 0.846, 0.228, Math.sin(i) * 0.034)
    }
    // Open industrial rack frame (clean metal side posts, no cloudy bio-cabinet panes).
    for (const s of [-1, 1]) {
      box(x + s * width / 2, 1.55, 0.833, 0.076, 2.4, 0.066, armor)
      for (let j = 0; j < 3; j++) {
        const y = 0.14 + j * 0.056
        for (let l = -1; l <= 1; l++) {
          const u = x + s * 0.624 + l * 0.314
          box(u, y, 0.818, 0.272, 0.036, 0.024, dark)
          box(u, y + 0.005, 0.831, 0.235, 0.012, 0.007, gold)
        }
      }
    }
    for (const y of [0.388, 2.712]) box(x, y, 0.84, w - 0.241, 0.103, 0.08, armor)
    for (let i = 0; i < 3; i++) box(x - 0.11 + 0.11 * i, 2.808, 0.817, 0.079, 0.021, 0.015, i ? aqua : gold)
  }
  k.finish(true)
}

// Small clusters where a handle or a passing cart has chipped the enamel.
function cabinetWear(k: Kit) {
  function chip(x: number, y: number, z: number, length: number, roll: number) {
    const shape = new T.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(length * 0.45, 0.003)
    shape.lineTo(length, -0.005)
    shape.lineTo(length * 0.6, -0.009)
    shape.lineTo(length * 0.24, -0.022)
    k.part(new T.ShapeGeometry(shape), '#a3a99f', x, y, z, 0, roll)
    k.box(x + 0.012, y - 0.027, z, 0.014, 0.007, 0.002, '#818b89', 0, roll - 0.42)
  }
  for (const [x, w] of [[-3.78, 0.093], [-1.962, 0.139], [-1.8, 0.036], [0.753, 0.074], [3.58, 0.167]])
    chip(x, 1.094, 0.934, w, -0.026)
  for (const [x, y, a] of [[-3.61, 0.49, -0.35], [-2.57, 0.517, -0.76], [-1.51, 0.234, 0.21],
    [-0.267, 0.79, 0.56], [0.682, 0.284, -0.46], [1.961, 0.717, 0.67], [3.907, 0.824, -0.65]])
    chip(x, y, 0.889, 0.069, a)
  // A peeling ringed planet sticker below the samples bin.
  const x = 2.438, y = 0.286
  k.box(x, y, 0.892, 0.214, 0.128, 0.005, '#eab758', 0, 0.18)
  disc(k, x, y, 0.895, 0.051, 0.004, dark)
  disc(k, x, y, 0.898, 0.042, 0.003, '#f2ce6b')
  k.part(new T.TorusGeometry(1, 0.068, 5, 28).scale(0.087, 0.023, 0.024), dark, x, y, 0.901, 0, 0.36)
  k.box(x + 0.083, y + 0.067, 0.897, 0.023, 0.022, 0.006, '#ede1c5', 0, -0.29)
}

function workbench(parent: T.Group, book: FieldBook) {
  const group = mount(parent, 'Instrument bench', 6.92, 0, -2.35, -half)
  const k = kit(group)
  const { box, drum, part } = k
  box(0, 0.512, 0.409, 8.98, 1.024, 0.824, dark)
  box(0, 1.039, 0.465, 9.02, 0.122, 0.936, '#4c5463')
  box(0, 1.01, 0.935, 8.99, 0.046, 0.018, '#fcee09')
  box(0, 2.007, 0.076, 8.99, 1.799, 0.154, dark)
  box(0, 2.845, 0.491, 9.03, 0.144, 0.984, armor)
  for (let i = -2; i <= 2; i++) {
    const x = 1.79 * i
    box(x, 2.772, 0.636, 1.611, 0.049, 0.37, dark)
    for (const z of [0.56, 0.711]) box(x, 2.743, z, 1.51, 0.022, 0.101, '+#ffffd3')
    for (const s of [-1, 1]) {
      box(x + s * 0.762, 2.742, 0.636, 0.048, 0.044, 0.315, silver)
      for (const z of [0.56, 0.711]) drum(x + s * 0.762, 2.719, z, 0.012, 0.009, dark, 0.012, 6)
    }
    if (Math.abs(i) < 2) {
      box(x, 0.553, 0.843, 1.751, 0.741, 0.088, armor)
      book.tag(group, [11, 12, 9][i + 1], x - 0.337, 0.769, 0.892, 0.249, 0.046 * (i || -1))
      for (const s of [-1, 1]) {
        box(x + s * 0.121, 0.751, 0.921, 0.062, 0.083, 0.073, dark)
        const u = x + s * 0.817
        box(u, 0.301, 0.893, 0.089, 0.193, 0.04, '#b77947')
        for (const y of [0.241, 0.361, 0.867]) disc(k, u, y, 0.917, 0.017, 0.011, dark, 6)
        drum(u + s * 0.046, 0.301, 0.922, 0.022, 0.159, '#e1ae61', 0.022, 10)
        const guard = new T.Shape()
        guard.moveTo(0, 0)
        guard.lineTo(-s * 0.159, 0)
        guard.lineTo(0, -0.159)
        part(new T.ExtrudeGeometry(guard, { depth: 0.021, bevelEnabled: false }), '#ce9358',
          x + s * 0.859, 0.91, 0.886)
        disc(k, x + s * 0.121, 0.751, 0.918, 0.052, 0.037, '#cd9051', 10)
      }
      part(new T.CylinderGeometry(0.024, 0.024, 0.304, 12), silver, x, 0.753, 0.959, 0, half)
      for (let j = 0; j < 5; j++) box(x + 0.239 + j * 0.052, 0.757, 0.89, 0.023, 0.102, 0.015, dark, 0, -0.33)
      // A single mitred channel keeps the glowing neon core continuous at the elbows.
      for (const [z, r, color] of [[0.886, 0.109, dark], [0.897, 0.074, '+#008c7a'],
        [0.906, 0.023, '+#00f5d4']] as const) {
        const channel = new T.Shape()
        channel.moveTo(-0.696 - r * 0.84, 0.706 - r * 0.55)
        channel.lineTo(-0.497 - r * 0.54, 0.412 - r)
        for (let j = 1; j < 20; j++) {
          const y = r < 0.03 ? 0.008 * Math.sin(j * 7.7 + i) : 0
          channel.lineTo((j / 20 - 0.5) * 0.94, 0.412 - r + y)
        }
        channel.lineTo(0.497 + r * 0.54, 0.412 - r)
        channel.lineTo(0.696 + r * 0.84, 0.706 - r * 0.55)
        channel.lineTo(0.696 - r * 0.84, 0.706 + r * 0.55)
        channel.lineTo(0.497 - r * 0.54, 0.412 + r)
        channel.lineTo(-0.497 + r * 0.54, 0.412 + r)
        channel.lineTo(-0.696 + r * 0.84, 0.706 + r * 0.55)
        part(new T.ExtrudeGeometry(channel, { depth: 0.014, bevelEnabled: false }), color, x, 0, z)
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const y = 0.287 + j * 0.258
        box(x, y, 0.846, 1.723, 0.225, 0.082, armor)
        for (const s of [-1, 1]) box(x + s * 0.331, y, 0.92, 0.07, 0.071, 0.099, dark)
        box(x, y, 0.974, 0.751, 0.072, 0.055, dark)
        box(x, y, 1.003, 0.391, 0.038, 0.014, '+#7988ff')
        box(x + 0.715, y, 0.89, 0.135, 0.067, 0.023, dark)
        for (const s of [-1, 1]) {
          disc(k, x + s * 0.81, y + 0.069, 0.89, 0.014, 0.01, silver, 8)
          box(x + s * 0.298, y, 0.978, 0.032, 0.078, 0.062, silver)
        }
        box(x + 0.715, y, 0.904, 0.091, 0.028, 0.013, j ? aqua : gold)
      }
    }
  }
  cabinetWear(k)
  toolRack(group)
  book.sketch(group, 2, -0.826, 1.518, 0.192, 0.304, -0.095, false)
  const pin = powerSupply(group, k)
  const monitor = specimenBank(group, k)
  // Kulibin electronics repair rig: soldering station, yellow multimeter, 3 guitar pedals, PCBs & portal cells!
  buildWorkbenchElectronics(k, 1.1)
  // Anti-static repair mat & large Metal Electric Guitar undergoing repair right on the main workbench!
  box(-0.25, 1.113, 0.56, 1.65, 0.024, 0.58, '#1e242e')
  for (let j = 0; j <= 36; j++)
    box(-1.02 + j * 0.042, 1.126, 0.82, 0.005, 0.003, j % 5 ? 0.018 : 0.04, '#fcee09')
  buildElectricGuitar(group, -0.45, 1.158, 0.55, -half + 0.12, 0, 0, '#fcee09', dark, aqua)
  // Diagnostic alligator test leads plugged from guitar jack to bench oscilloscope & multimeter.
  pipe(k, [[-0.65, 1.18, 0.62], [-0.95, 1.14, 0.72], [-1.25, 1.14, 0.68]], 0.009, '#00f5d4')
  pipe(k, [[-0.25, 1.18, 0.45], [0.22, 1.14, 0.42], [0.68, 1.14, 0.56]], 0.009, '#ff2e97')
  // Compact spare audio rack / parts bin on right side of bench (replacing test-tube rack & sprout mug).
  buildAudioServerUnit(k, 2.85, 1.1, 0.62, 0.78, 0.34, 0.42, 0)
  buildCableSpool(k, 3.65, 1.1, 0.62, 0.14, '#fcee09')
  buildCableSpool(k, 4.02, 1.1, 0.62, 0.12, '#00f5d4')
  // A pencil resting across the margin of the schematic notes.
  const pad = mount(group, 'Bench observations', -2.88, 1.11, 0.623, -0.236)
  pad.rotation.x = -half
  book.sketch(pad, 0, 0, 0, 0, 0.351, 0, false)
  part(new T.CylinderGeometry(0.014, 0.014, 0.307, 6), '#ffad3d', -2.81, 1.141, 0.756, -0.51, half)
  const spin = separator(group, pin)
  const culture = mount(group, 'Curious culture', 0.42, 1.17, 0.44)
  const rig = kit(culture, true)
  // Oscillating harmonic tuning antenna & diagnostic LED beacon on the bench.
  rig.drum(0, -0.02, 0, 0.075, 0.04, dark, 0.085, 12)
  rig.drum(0, 0.07, 0, 0.014, 0.16, '#c47843', 0.01, 8)
  rig.part(new T.TorusGeometry(0.042, 0.008, 6, 20), '#fcee09', 0, 0.15, 0, 0, 0, half)
  rig.oval(0, 0.15, 0, 0.024, 0.024, 0.024, '+#00f5d4')
  rig.finish()
  k.finish(true)
  return (state: LabActions, reduced: boolean, time: number) => {
    spin(state, reduced)
    monitor(reduced ? 0 : time, state.rotorSpeed)
    culture.rotation.y = reduced ? 0 : -state.rotorSpeed + 0.38 * Math.sin(time * 1.37)
    culture.rotation.z = reduced ? 0 : 0.17 * Math.sin(time * 1.81) + state.rotorSpeed * 0.34
  }
}

function incubator(parent: T.Group, book: FieldBook) {
  const desk = mount(parent, 'Incubator diagnostics', analyzer.x, 0, analyzer.z, half)
  const k = kit(desk)
  const { box, part } = k
  part(new RoundedBoxGeometry(2.49, 1.082, 0.944, 2, 0.081), '#282e3a', 0, 0.548, 0)
  box(0, 1.12, 0, 2.507, 0.086, 0.963, '#fcee09')
  for (const x of [-0.606, 0.606]) {
    box(x, 0.561, 0.471, 1.066, 0.726, 0.046, dark)
    box(x, 0.56, 0.505, 1.018, 0.681, 0.041, '#323a48')
    book.tag(desk, x < 0 ? 11 : 14, x, 0.613, 0.529, 0.266, -0.04)
    for (const s of [-1, 1]) box(x + s * 0.208, 0.761, 0.572, 0.048, 0.068, 0.103, dark)
    part(new T.CylinderGeometry(0.026, 0.026, 0.453, 12), silver, x, 0.761, 0.618, 0, half)
    for (let i = 0; i < 9; i++) box(x - 0.32 + 0.08 * i, 0.419, 0.529, 0.038, 0.193, 0.015, dark, 0, -0.21)
  }
  const monitor = scanner(desk, k)
  book.sketch(desk, 3, 0.955, 0.803, 0.645, 0.371, -0.136)
  diagnostics(desk, k)
  // Spare armored portal energy cell sitting beside the CRT monitor (replacing old flask).
  buildCrystalBox(k, -0.948, 1.301, 0.168, 0.28, 0.22, aqua)
  for (const s of [-1, 1]) {
    pipe(k, [[0.66, 2.128 + 0.067 * s, -0.213], [1.029, 2.165 + 0.087 * s, -0.224],
      [1.306, 1.936 + 0.059 * s, -0.209], [1.83, 1.773 + 0.061 * s, -0.066],
      [2.361, 2.207, 0.417]], 0.022, s > 0 ? '#a95941' : '#407381')
  }
  k.finish(true)

  const stand = mount(parent, 'Amber incubator', -2.34, 0, -6.1, half)
  const base = kit(stand)
  base.drum(0, 0.095, 0, 0.607, 0.19, dark, 0.557, 12)
  base.drum(0, 0.207, 0, 0.54, 0.077, gold, 0.539, 12)
  for (const s of [-1, 1]) {
    base.box(s * 0.391, 0.514, 0, 0.135, 0.649, 0.261, armor)
    base.part(new T.CylinderGeometry(0.17, 0.17, 0.24, 16), silver, s * 0.417, 0.728, 0, 0, half)
    base.part(new T.CylinderGeometry(0.124, 0.124, 0.041, 16), dark, s * 0.545, 0.728, 0, 0, half)
    base.part(new T.CylinderGeometry(0.078, 0.078, 0.045, 8), '#cca264', s * 0.57, 0.728, 0, 0, half)
    base.box(s * 0.593, 0.728, 0, 0.012, 0.019, 0.12, dark, 0, 0, 0.62)
  }
  base.drum(0, 0.255, 0, 0.552, 0.052, armor, 0.517, 12)
  base.drum(0, 0.286, 0, 0.341, 0.022, dark, 0.334, 12)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.393
    base.drum(0.457 * Math.cos(a), 0.286, 0.457 * Math.sin(a), 0.034, 0.021, silver, 0.033, 6)
  }
  hose(base, [[0, 2.38, 0.336], [0, 2.604, 0.371], [0.181, 2.775, 0.207],
    [0.297, 2.748, -0.243], [0.303, 2.699, -0.66]], 0.072, '#596978')
  base.finish(true)
  const jar = mount(stand, 'Suspension', 0, 1.334, 0)
  jar.rotation.x = 0.302
  const tank = kit(jar)
  tank.drum(0, -0.769, 0, 0.406, 0.34, armor, 0.51)
  for (const y of [-0.603, 0.806]) {
    tank.drum(0, y, 0, 0.509, 0.115, dark)
    tank.drum(0, y, 0, 0.515, 0.034, gold)
    tank.drum(0, y + (y < 0 ? 0.066 : -0.066), 0, 0.44, 0.022, '+#ffe897')
  }
  for (const s of [-1, 1]) {
    const x = s * 0.315
    tank.box(x, 0.091, -0.317, 0.066, 1.53, 0.053, armor, -s * 0.79)
    for (const y of [-0.604, 0.807]) {
      tank.box(x, y, 0.375, 0.095, 0.143, 0.093, armor, s * 0.72)
      tank.box(x, y, 0.402, 0.034, 0.051, 0.079, silver, s * 0.72)
    }
  }
  tank.box(0, -0.752, 0.463, 0.312, 0.132, 0.082, dark)
  for (let i = 0; i < 5; i++)
    tank.box((i - 2) * 0.054, -0.752, 0.51, 0.034, 0.084, 0.024, i < 3 ? gold : armor)
  for (const y of [-0.609, 0.81]) for (const s of [-1, 1]) {
    const a = s * 1.358
    tank.box(0.503 * Math.sin(a), y, 0.503 * Math.cos(a), 0.131, 0.197, 0.066, '#b28146', a)
    tank.part(new T.CylinderGeometry(0.039, 0.039, 0.035, 6), silver,
      0.54 * Math.sin(a), y, 0.54 * Math.cos(a), a, 0, half)
  }
  tank.drum(0, 0.936, 0, 0.472, 0.166, armor, 0.296)
  vessel(jar, 0.445, 1.41, '#00f5d4', false).position.y = -0.6
  // Alien Portal Reactor Core & Copper Tesla Coils (replacing the brain-eye).
  tank.part(new T.OctahedronGeometry(0.24, 0).scale(0.85, 1.65, 0.85), '+#00f5d4', 0, 0.12, 0)
  tank.part(new T.OctahedronGeometry(0.14, 0).scale(0.9, 1.5, 0.9), '+#fcee09', 0, 0.12, 0, 0.78)
  for (let i = 0; i < 4; i++) {
    const y = -0.26 + i * 0.26
    tank.part(new T.TorusGeometry(0.29 - Math.abs(i - 1.5) * 0.03, 0.022, 8, 32), '#c47843', 0, y, 0, 0, 0, half)
  }
  tank.part(new T.TorusGeometry(0.32, 0.015, 8, 32), '+#ff2e97', 0, 0.12, 0, 0.52, 0.44, 0.2)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3
    tank.drum(Math.sin(a) * 0.31, 0.12, Math.cos(a) * 0.31, 0.02, 1.12, '#2d3442', 0.02, 8)
    tank.oval(Math.sin(a) * 0.31, 0.12, Math.cos(a) * 0.31, 0.036, 0.08, 0.036, '+#ff9e3d')
  }
  const stream = aerate(jar, 0, -0.53, 0, 0.378, 1.26, '#80fff0')
  tank.drum(0, 1.045, 0, 0.226, 0.068, dark, 0.226, 12)
  tank.drum(0, 1.093, 0, 0.174, 0.045, silver, 0.166, 12)
  tank.finish(true)
  const ring = new T.Mesh(new T.TorusGeometry(0.456, 0.022, 8, 48), new T.MeshBasicMaterial({ color: '#fcee09' }))
  ring.rotation.x = half
  jar.add(ring)
  return (scanning: boolean, time: number, reduced: boolean) => {
    stream(reduced ? 0 : time)
    ring.visible = scanning
    const level = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.1)
    ring.position.y = -0.48 + 1.16 * level
    monitor(scanning, level)
  }
}

export function equipment(room: T.Group) {
  const book = fieldBook()
  trolley(room, book)
  cabinets(room, false, book)
  cabinets(room, true, book)
  const spin = workbench(room, book)
  const scan = incubator(room, book)
  const animateBays = recovery(room)
  return (state: LabActions, time: number, reduced: boolean) => {
    animateBays(reduced ? 0 : time)
    spin(state, reduced, time)
    scan(state.scanning, time, reduced)
  }
}

// Replace old biology jars/flasks in the west cabinet with touring road cases,
// compact guitar amps, audio rack gear, coiled cables and glowing crystal cells.
function samples(k: Kit, center: number, bottom: number, width: number, shelf: number) {
  const z = 0.48
  if (shelf === 0) {
    buildFlightCase(k, center - 0.64, bottom, z, 0.86, 0.44, 0.52, 0.02, '#fcee09')
    buildShelfAmp(k, center + 0.32, bottom, z, 0.72, 0.46, 0.46, -0.05, '#fcee09')
    buildCableSpool(k, center + 0.92, bottom, z, 0.16, '#c47843')
  } else if (shelf === 1) {
    buildAudioServerUnit(k, center - 0.62, bottom, z, 0.88, 0.44, 0.48, 0)
    buildCrystalBox(k, center + 0.18, bottom, z, 0.42, 0.14, aqua)
    buildFlightCase(k, center + 0.78, bottom, z, 0.56, 0.38, 0.46, -0.06, '#ff2e97')
  } else if (shelf === 2) {
    buildCrystalBox(k, center - 0.78, bottom, z, 0.42, -0.1, '+#ff2e97')
    buildShelfAmp(k, center - 0.08, bottom, z, 0.68, 0.44, 0.44, 0.04, '#00f5d4')
    buildCableSpool(k, center + 0.54, bottom, z, 0.15, '#fcee09')
    buildCableSpool(k, center + 0.9, bottom, z, 0.14, '#00f5d4')
  } else {
    buildFlightCase(k, center - 0.58, bottom, z, 0.82, 0.38, 0.48, -0.04, '#00f5d4')
    buildAudioServerUnit(k, center + 0.32, bottom, z, 0.74, 0.4, 0.46, 0.03)
    buildCrystalBox(k, center + 0.92, bottom, z, 0.36, 0.18, gold)
  }
  void width
}

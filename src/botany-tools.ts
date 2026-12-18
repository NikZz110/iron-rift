import * as T from 'three'
import { casing } from './botany-equipment'
import { kit, mount, type Kit } from './lab-kit'
import { disc } from './lab-instruments'
import { buildCableSpool, buildCrystalBox, buildFlightCase } from './kulibin-props'
import { pottingShelf } from './underground-plan'

const half = Math.PI / 2
const iron = '#252a34', brass = '#c47843', yellow = '#fcee09', steel = '#3e4759', chrome = '#9da8ba'

function hangingTechTools(k: Kit) {
  // Wrench, soldering gun & caliper hanging on the cyberpunk pegboard rail (no gardening tools).
  for (const [i, x] of [-0.545, -0.291, -0.042].entries()) {
    k.part(new T.TorusGeometry(0.052, 0.01, 7, 18), brass, x, 2.219, 0.14, half)
    if (i === 0) {
      // Heavy steel wrench
      k.box(x, 1.86, 0.14, 0.048, 0.56, 0.022, chrome)
      k.part(new T.TorusGeometry(0.068, 0.02, 6, 16, Math.PI * 1.4), chrome, x, 1.56, 0.14, 0, 0.4)
    } else if (i === 1) {
      // Cyber-yellow heavy screwdriver / solder driver
      k.drum(x, 2.04, 0.14, 0.036, 0.24, yellow, 0.034, 10)
      k.drum(x, 1.72, 0.14, 0.012, 0.42, chrome, 0.012, 8)
    } else {
      // Coiled turquoise test lead hanging on hook
      k.part(new T.TorusGeometry(0.11, 0.016, 8, 24), '#00f5d4', x, 1.98, 0.14)
      k.part(new T.TorusGeometry(0.085, 0.014, 8, 24), yellow, x, 1.96, 0.155)
    }
  }
}

export function pottingStation(room: T.Group) {
  const board = mount(room, 'Potting shelf', pottingShelf.x, 0, pottingShelf.z, half)
  const k = kit(board)
  const { box } = k
  casing(k, 0, 1.715, 0.051, 1.478, 2.013, 0.101, iron, 0.046)
  casing(k, 0, 1.711, 0.1, 1.371, 1.906, 0.038, '#1b202b')
  for (const s of [-1, 1]) {
    const x = s * 0.649
    for (const y of [0.809, 2.618]) disc(k, x, y, 0.126, 0.022, 0.016, brass, 6)
    box(x, 2.233, 0.138, 0.069, 0.126, 0.09, brass)
    box(x, 0.776, 0.248, 0.048, 0.04, 0.346, brass, 0, 0, -0.643)
    box(x, 0.763, 0.09, 0.062, 0.251, 0.068, steel)
    box(x * 0.72, 2.523, 0.196, 0.047, 0.08, 0.249, brass)
  }
  casing(k, 0, 2.516, 0.321, 1.203, 0.155, 0.25, steel, 0.057)
  casing(k, 0, 2.454, 0.321, 1.07, 0.077, 0.204, '+#fcee09')
  k.part(new T.CylinderGeometry(0.021, 0.021, 1.316, 12), brass, 0, 2.238, 0.164, 0, half)
  hangingTechTools(k)
  casing(k, 0, 0.892, 0.24, 1.467, 0.088, 0.47, iron)
  box(0, 0.91, 0.474, 1.413, 0.017, 0.011, yellow)
  // Shelf contents: crystal containment crate, compact toolbox & copper cable spool (no seed jars or clay pots).
  buildCrystalBox(k, -0.44, 0.935, 0.25, 0.34, 0.08, '+#00f5d4')
  buildFlightCase(k, 0.06, 0.935, 0.25, 0.42, 0.24, 0.32, -0.05, yellow)
  buildCableSpool(k, 0.5, 0.935, 0.25, 0.13, brass)
  k.finish(true)
  return board
}

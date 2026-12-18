import * as T from 'three'
import { kit, mount } from './lab-kit'

const poses = {
  adult: { scale: 1.05, yaw: -1.94, core: '+#00f5d4', ring: '+#fcee09' },
  child: { scale: 0.92, yaw: -2.41, core: '+#ff2e97', ring: '+#00f5d4' },
  small: { scale: 0.82, yaw: -2.71, core: '+#fcee09', ring: '+#ff2e97' },
} as const
type Size = keyof typeof poses

// Suspended alien portal power-core modules (replacing humanoid clones inside lift pods).
export function sleeper(row: T.Group, size: Size, x: number, z: number) {
  const { scale, yaw, core, ring } = poses[size]
  const figure = mount(row, 'Clone ' + size, x, 1.38, z, yaw)
  const module = mount(figure, 'Power core module', 0, 0, 0)
  module.scale.setScalar(scale)
  const k = kit(module, true)
  const graphite = '#252a34', copper = '#c47843', brass = '#e0a94f'
  // Central faceted portal crystal & energy spindle.
  k.part(new T.OctahedronGeometry(0.18, 0).scale(0.85, 1.85, 0.85), core, 0, 0, 0)
  k.drum(0, 0, 0, 0.055, 0.92, graphite, 0.055, 12)
  // Upper and lower industrial emitter caps with copper coils.
  for (const s of [-1, 1]) {
    k.drum(0, s * 0.44, 0, 0.24, 0.11, graphite, 0.19, 12)
    k.drum(0, s * 0.36, 0, 0.26, 0.04, copper, 0.26, 16)
    k.drum(0, s * 0.51, 0, 0.12, 0.06, brass, 0.08, 10)
    k.part(new T.TorusGeometry(0.28, 0.018, 8, 28), ring, 0, s * 0.22, 0, 0, 0, Math.PI / 2)
  }
  // Diagonal gyroscopic stabilizer hoop & three side capacitor rods.
  k.part(new T.TorusGeometry(0.32, 0.016, 8, 32), copper, 0, 0, 0, 0.55, 0.42, 0.3)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3
    k.drum(Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24, 0.024, 0.72, graphite, 0.024, 8)
    k.drum(Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24, 0.032, 0.16, core, 0.032, 8)
  }
  k.finish()
  return figure
}

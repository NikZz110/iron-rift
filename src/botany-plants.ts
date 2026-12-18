import * as T from 'three'
import { kit, mount, type Kit } from './lab-kit'
import { buildAudioServerUnit, buildEnergyWeaponStand } from './kulibin-props'

const tau = Math.PI * 2
const half = Math.PI / 2
const dark = '#161a22'
const graphite = '#252a34'
const steel = '#454e60'
const copper = '#c47843'
const yellow = '#fcee09'
const teal = '+#00f5d4'
const magenta = '+#ff2e97'
const yellowLit = '+#fcee09'

type Point = [number, number, number]
function radial(a: number, r: number, y: number): Point {
  return [r * Math.sin(a), y, r * Math.cos(a)]
}

/**
 * 1. Alien Portal Crystal Stabilizer Pod (replaces orchid)
 */
function orchid(k: Kit) {
  k.drum(0, 0.08, 0, 0.28, 0.16, graphite, 0.24, 8)
  k.drum(0, 0.17, 0, 0.26, 0.03, yellow, 0.26, 8)
  k.part(new T.OctahedronGeometry(0.19, 0).scale(0.85, 1.85, 0.85), teal, 0, 0.52, 0, 0.35)
  k.part(new T.TorusGeometry(0.25, 0.018, 8, 24), copper, 0, 0.52, 0, 0.4, 0.5)
  k.part(new T.TorusGeometry(0.22, 0.014, 8, 24), magenta, 0, 0.52, 0, -0.5, -0.3)
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3
    k.drum(...radial(a, 0.22, 0.48), 0.018, 0.62, steel, 0.018, 8)
  }
}

/**
 * 2. Prototype Portal / Sonic Energy Weapon on Display Stand (replaces bell)
 */
function bell(k: Kit) {
  buildEnergyWeaponStand(k, 0, 0.04, 0, 0, 1.15)
}

/**
 * 3. Multi-Crystal Alien Artifact Cluster (replaces eyeBulb)
 */
function eyeBulb(k: Kit) {
  k.drum(0, 0.12, 0, 0.3, 0.2, graphite, 0.26, 12)
  k.drum(0, 0.23, 0, 0.28, 0.035, copper, 0.28, 12)
  k.part(new T.OctahedronGeometry(0.22, 0).scale(0.9, 1.4, 0.9), teal, 0, 0.46, 0)
  k.part(new T.TorusGeometry(0.28, 0.018, 8, 24), yellowLit, 0, 0.36, 0, 0, 0, half)
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    const shard = new T.ConeGeometry(0.068, 0.42, 5)
    k.part(shard, i % 2 ? magenta : teal, ...radial(a, 0.2, 0.4), a, 0, 0.42)
  }
}

/**
 * 4. Pro Audio Equalizer & Tube Amp Rack Unit (replaces sundew)
 */
function sundew(k: Kit) {
  buildAudioServerUnit(k, 0, 0.02, 0, 0.56, 0.66, 0.48, 0)
  k.box(0, 0.7, 0, 0.58, 0.04, 0.5, yellow)
}

/**
 * 5. Cyberpunk Server Blade & Copper Coil Module (replaces fern)
 */
function fern(k: Kit) {
  k.box(0, 0.36, 0, 0.52, 0.72, 0.46, dark)
  k.box(0, 0.73, 0, 0.54, 0.035, 0.48, graphite)
  for (let i = 0; i < 4; i++) {
    const y = 0.12 + i * 0.16
    k.box(0, y, 0.235, 0.44, 0.1, 0.024, graphite)
    k.box(-0.08, y, 0.252, 0.22, 0.022, 0.01, i % 2 ? teal : yellowLit)
    k.box(0.14, y, 0.252, 0.06, 0.04, 0.012, magenta)
  }
  k.part(new T.TorusGeometry(0.16, 0.018, 6, 20), copper, 0, 0.82, 0, 0, 0, half)
}

const flora = { orchid, bell, eyeBulb, sundew, fern }
export type Species = keyof typeof flora

/**
 * Share the procedural hardware models across all rack bays.
 */
export function nursery() {
  const models = new Map<Species, T.Group>()
  return (bed: T.Group, species: Species, index: number, x: number, y: number, z: number, scale: number) => {
    let model = models.get(species)
    if (!model) {
      model = new T.Group()
      const k = kit(model)
      // Clean metallic industrial docking pad (no roots or soil!)
      k.drum(0, 0.02, 0, 0.34, 0.04, dark, 0.32, 12)
      flora[species](k)
      k.finish(true)
      models.set(species, model)
    }
    const item = model.clone()
    item.name = bed.name + ' ' + species + ' ' + (index + 1)
    item.userData.species = species
    item.position.set(x, y, z)
    const s = Math.max(0.86, scale)
    item.scale.set(s, s, s)
    item.rotation.y = species === 'sundew' || species === 'fern' || species === 'bell' ? 0 : Math.sin(7 * x + 3 * y) * 0.5
    bed.add(item)
    return item
  }
}

/**
 * Replaces the giant green/blue alien pitcher monster in the central light well
 * with a Giant Alien Portal Stabilizer Core whose 3 armored cyber-yellow/turquoise
 * emitter petals unfold when pulling the E lever!
 */
export function pitcher(parent: T.Group) {
  const reactor = mount(parent, 'Blue trumpet pitcher', 0, 0.281, 0, -0.26)
  reactor.userData.species = 'pitcher'
  const k = kit(reactor)
  // Heavy octagonal cyberpunk emitter pedestal
  k.drum(0, 0.14, 0, 0.62, 0.28, dark, 0.54, 8)
  k.drum(0, 0.3, 0, 0.56, 0.06, yellow, 0.56, 8)
  k.drum(0, 0.72, 0, 0.22, 0.84, graphite, 0.18, 12)
  for (let i = 0; i < 4; i++) {
    k.part(new T.TorusGeometry(0.32 - i * 0.025, 0.024, 8, 28), copper, 0, 0.45 + i * 0.22, 0, 0, 0, half)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    k.box(...radial(a, 0.48, 0.36), 0.1, 0.56, 0.08, steel, a, 0, 0.38)
    k.box(...radial(a, 0.52, 0.38), 0.04, 0.4, 0.03, i % 2 ? teal : magenta, a, 0, 0.38)
  }
  // Massive central hovering Alien Portal Crystal Core!
  k.part(new T.OctahedronGeometry(0.32, 0).scale(0.9, 1.55, 0.9), teal, 0, 1.52, 0)
  k.part(new T.OctahedronGeometry(0.18, 0).scale(0.95, 1.45, 0.95), yellowLit, 0, 1.52, 0, 0.78)
  k.finish(true)

  // Three articulated stabilizer emitter wings that unfold cleanly on E (Trumpet crown).
  const crown = mount(reactor, 'Trumpet crown', 0, 1.34, 0)
  const horns = [0, 1, 2].map((i) => {
    const horn = mount(crown, 'Stabilizer wing ' + (i + 1), 0, 0, 0, (i * tau) / 3)
    const b = kit(horn, true)
    // Tall armored stabilizer fin with copper induction coil & glowing tip
    b.box(0, 0.46, 0.36, 0.18, 0.96, 0.12, graphite, 0, 0, -0.22)
    b.box(0, 0.48, 0.43, 0.1, 0.82, 0.03, yellow, 0, 0, -0.22)
    b.box(0, 0.52, 0.29, 0.08, 0.74, 0.03, i === 1 ? magenta : teal, 0, 0, -0.22)
    b.drum(0, 0.96, 0.26, 0.11, 0.18, copper, 0.06, 12)
    b.part(new T.TorusGeometry(0.15, 0.018, 6, 20), teal, 0, 0.96, 0.26, 0, 0, half)
    b.finish(true)
    return horn
  })
  return (bloom: number, time: number) => {
    crown.scale.set(0.84 + 0.22 * bloom, 0.65 + 0.42 * bloom, 0.84 + 0.22 * bloom)
    crown.rotation.y = time * 0.35
    horns.forEach((horn, i) => {
      horn.rotation.x = -0.18 + bloom * 0.52 + 0.025 * Math.sin(time * 1.4 + i)
    })
  }
}

export function trailingVine(_bed: T.Group) {
  // Removed legacy hanging plant vine.
}

export function droppedPetals(_room: T.Group) {
  // Removed legacy dropped orchid petals.
}

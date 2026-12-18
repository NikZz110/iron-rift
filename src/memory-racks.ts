import * as T from 'three'
import type { Kit } from './lab-kit'
import {
  buildAudioServerUnit,
  buildCableSpool,
  buildCrystalBox,
  buildFlightCase,
  buildShelfAmp,
} from './kulibin-props'
import { texture } from './workshop'
import { shelfAngles } from './underground-plan'

const tau = 2 * Math.PI
const rim = '#181c26'
const light = '+#fcee09'
const colors = ['#00f5d4', '#fcee09', '#ff2e97']
type Indicator = { matrix: T.Matrix4; channel: number; brightness: number }

/**
 * Replaces the hundreds of identical Mind Blowers memory vials with varied
 * heavy equipment shelves: touring flight cases, guitar amplifiers/speakers,
 * coiled cable spools, toolboxes, audio/power packs, and glowing alien crystals
 * in armored containment crates!
 */
export function racks(room: T.Group, k: Kit, _details: T.Texture) {
  const { box, part } = k
  const indicators: Indicator[] = []

  function band(y: number, inner: number, outer: number, rise: number, thickness: number, color: string) {
    const points = [
      [inner, y], [outer, y + rise], [outer, y + rise - thickness],
      [inner, y - thickness], [inner, y],
    ].map(([r, h]) => new T.Vector2(r, h))
    part(new T.LatheGeometry(points.reverse(), 88, tau / 24, tau * 22 / 24), color, 0, 0, 0)
  }

  // Industrial graphite ribbed wall backing behind the curved shelves.
  const lining = texture(512, 512, (c) => {
    const fade = c.createLinearGradient(0, 0, 0, 512)
    fade.addColorStop(0, '#141720')
    fade.addColorStop(0.38, '#232834')
    fade.addColorStop(0.82, '#343c4d')
    fade.addColorStop(1, '#252a34')
    c.fillStyle = fade
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#0d101855'
    c.fillRect(0, 0, 8, 512)
  })
  lining.wrapS = lining.wrapT = T.RepeatWrapping
  lining.repeat.set(22, 4 / 0.696)
  lining.offset.y = -0.82 / 0.696
  room.add(new T.Mesh(
    new T.CylinderGeometry(4.93, 4.93, 4, 88, 1, true, tau / 24, tau * 22 / 24).translate(0, 2, 0),
    new T.MeshBasicMaterial({ map: lining, side: T.BackSide }),
  ))

  band(0.52, 4.32, 4.97, 0, 0.52, rim)
  band(0.18, 4.29, 4.4, 0, 0.035, '+#fcee09')
  band(4, 4.17, 4.98, 0, 0.64, rim)
  band(3.43, 4.13, 4.3, 0, 0.062, '+#00f5d4')
  for (let level = 0; level < 4; level++) {
    const y = 0.53 + level * 0.696
    band(y, 4.13, 4.95, 0.06, 0.093, '+#343c4d')
    band(y, 4.115, 4.15, 0, 0.097, '+#181c26')
    band(y - 0.094, 4.12, 4.92, 0.06, 0.02, rim)
  }

  for (const [i, a] of shelfAngles.entries()) {
    function trim(angle: number, radius: number, y: number, w: number, h: number, d: number, c: string) {
      box(radius * Math.sin(angle), y, radius * Math.cos(angle), w, h, d, c, angle)
    }
    const end = a - tau / 48
    if (i % 3 === 2 || i === 0 || i === shelfAngles.length - 1) {
      const seam = i === shelfAngles.length - 1 ? a + tau / 48 : end
      trim(seam, 4.54, 2, 0.105, 4, 0.91, rim)
      trim(seam, 4.08, 2, 0.04, 2.98, 0.035, '#2b3240')
    }
    trim(a, 4.145, 3.61, 0.85, 0.034, 0.09, i % 2 ? '+#00f5d4' : '+#fcee09')
    trim(a, 4.29, 0.32, 0.95, 0.18, 0.08, '#252a34')

    // Populate each sector's 4 shelf tiers with distinct, varied equipment!
    const faceYaw = a + Math.PI
    for (let level = 0; level < 4; level++) {
      const y = 0.55 + level * 0.696
      trim(a, 4.105, y - 0.07, 0.16, 0.024, 0.03, light)

      const r = 4.52
      const sx = r * Math.sin(a)
      const sz = r * Math.cos(a)
      const kind = (i * 3 + level * 5) % 6
      const channel = (kind % 3) + 1

      if (kind === 0) {
        // Large Touring Flight Case with cyber-yellow latches
        buildFlightCase(k, sx, y, sz, 0.78, 0.44, 0.52, faceYaw, '#fcee09')
      } else if (kind === 1) {
        // Guitar Combo Amp / Stage Speaker Monitor
        buildShelfAmp(k, sx, y, sz, 0.72, 0.46, 0.48, faceYaw, level % 2 ? '#fcee09' : '#00f5d4')
      } else if (kind === 2) {
        // Glowing Alien Crystal in Armored Containment Box + power battery beside it
        const left = a - 0.055, right = a + 0.055
        buildCrystalBox(k, r * Math.sin(left), y, r * Math.cos(left), 0.42, faceYaw, '+#00f5d4')
        buildFlightCase(k, r * Math.sin(right), y, r * Math.cos(right), 0.38, 0.32, 0.42, faceYaw, '#ff2e97')
      } else if (kind === 3) {
        // Audio / Power Rack Unit
        buildAudioServerUnit(k, sx, y, sz, 0.82, 0.42, 0.48, faceYaw)
      } else if (kind === 4) {
        // Twin Coiled Cable Spools + Toolbox
        const left = a - 0.06, right = a + 0.055
        buildCableSpool(k, r * Math.sin(left), y, r * Math.cos(left), 0.2, '#c47843')
        buildCableSpool(k, r * Math.sin(right), y, r * Math.cos(right), 0.18, level % 2 ? '#fcee09' : '#00f5d4')
      } else {
        // Stacked Spare Toolboxes + Magenta Crystal Containment Box
        const left = a - 0.055, right = a + 0.055
        buildFlightCase(k, r * Math.sin(left), y, r * Math.cos(left), 0.42, 0.24, 0.42, faceYaw, '#00f5d4')
        buildFlightCase(k, r * Math.sin(left), y + 0.24, r * Math.cos(left), 0.34, 0.2, 0.36, faceYaw + 0.12, '#fcee09')
        buildCrystalBox(k, r * Math.sin(right), y, r * Math.cos(right), 0.38, faceYaw, '+#ff2e97')
      }

      // Dynamic channel indicator bar mounted on the front lip of each bay
      const m = new T.Matrix4().makeRotationY(faceYaw)
      m.setPosition(4.115 * Math.sin(a), y + 0.06, 4.115 * Math.cos(a))
      indicators.push({ matrix: m, channel, brightness: 0.95 })
    }
  }

  // Instanced luminous indicator strips that highlight active blueprint category on E
  const bars = new T.InstancedMesh(
    new T.BoxGeometry(0.42, 0.032, 0.024),
    new T.MeshBasicMaterial(),
    indicators.length,
  )
  indicators.forEach(({ matrix }, idx) => bars.setMatrixAt(idx, matrix))
  room.add(bars)

  return (selected: number) => {
    const color = new T.Color()
    indicators.forEach(({ channel, brightness }, idx) => {
      const power = selected && channel !== selected ? 0.12 : brightness
      bars.setColorAt(idx, color.set(colors[channel - 1]).multiplyScalar(power))
    })
    bars.instanceColor!.needsUpdate = true
  }
}

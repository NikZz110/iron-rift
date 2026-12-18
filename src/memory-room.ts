import * as T from 'three'
import { kit, type Kit } from './lab-kit'
import { archive, chairYaw, reader } from './underground-plan'
import { racks } from './memory-racks'
import { cart, recliner } from './memory-props'
import { texture } from './workshop'

const tau = Math.PI * 2

function vaultPanelTexture() {
  return texture(512, 512, (c) => {
    c.fillStyle = '#252a34'
    c.fillRect(0, 0, 512, 512)
    // Two upper half side panels for the diagnostic cart + two lower tape/cell strips
    for (const ox of [0, 256]) {
      c.fillStyle = '#2c3240'
      c.fillRect(ox + 12, 12, 232, 232)
      c.strokeStyle = '#fcee09'
      c.lineWidth = 6
      c.strokeRect(ox + 18, 18, 220, 220)
      c.fillStyle = '#171b24'
      c.fillRect(ox + 34, 34, 188, 42)
      c.fillStyle = '#fcee09'
      c.font = 'bold 20px monospace'
      c.fillText(ox === 0 ? 'KULIBIN RIG' : 'TECH VAULT', ox + 46, 62)
      c.fillStyle = '#00f5d4'
      c.fillRect(ox + 34, 92, 188, 6)
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? '#1a1f2a' : '#3a4252'
        c.fillRect(ox + 34, 114 + i * 18, 188, 10)
      }
      c.fillStyle = '#ff2e97'
      c.fillRect(ox + 34, 224, 80, 6)
    }
    // Lower half: spare-part cell labels (used on storage tubes)
    c.fillStyle = '#fcee09'
    c.fillRect(16, 272, 224, 220)
    c.fillStyle = '#171b24'
    c.font = 'bold 22px monospace'
    c.fillText('BPS-01 CELL', 36, 330)
    c.fillText('PORTAL COIL', 36, 390)
    c.fillText('KT88 VALVE', 36, 450)
    c.fillStyle = '#00f5d4'
    c.fillRect(272, 272, 224, 220)
    c.fillStyle = '#171b24'
    c.fillText('AMP SPARES', 292, 340)
    c.fillText('RIFT SHARD', 292, 410)
  })
}

function holoBlueprintTexture() {
  return texture(1024, 512, (c) => {
    const slides = [
      { ox: 0, oy: 0, title: 'STANDBY // RIFT ARCHIVE', accent: '#00f5d4', kind: 'grid' },
      { ox: 512, oy: 0, title: 'PORTAL DEVICE MK-II', accent: '#00f5d4', kind: 'gun' },
      { ox: 0, oy: 256, title: 'IRON M1LF STAGE RIG', accent: '#fcee09', kind: 'stage' },
      { ox: 512, oy: 256, title: 'ALIEN ARTIFACT CORE', accent: '#ff2e97', kind: 'core' },
    ] as const
    for (const s of slides) {
      c.save()
      c.translate(s.ox, s.oy)
      c.fillStyle = '#111622'
      c.fillRect(0, 0, 512, 256)
      c.strokeStyle = 'rgba(0,245,212,0.16)'
      c.lineWidth = 1
      for (let x = 0; x <= 512; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke() }
      for (let y = 0; y <= 256; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke() }
      c.strokeStyle = s.accent
      c.lineWidth = 4
      c.strokeRect(10, 10, 492, 236)
      c.fillStyle = s.accent
      c.font = 'bold 20px monospace'
      c.fillText(s.title, 26, 40)
      if (s.kind === 'grid') {
        c.strokeStyle = '#fcee09'
        c.lineWidth = 3
        c.beginPath()
        for (let x = 36; x < 476; x += 6) {
          const y = 148 + Math.sin(x * 0.05) * 34 * Math.cos(x * 0.015)
          if (x === 36) c.moveTo(x, y); else c.lineTo(x, y)
        }
        c.stroke()
      } else if (s.kind === 'gun') {
        c.strokeStyle = '#00f5d4'
        c.lineWidth = 4
        c.strokeRect(120, 102, 230, 56)
        c.strokeRect(350, 114, 62, 32)
        c.strokeRect(150, 158, 48, 60)
        c.fillStyle = '#fcee09'
        c.fillRect(210, 114, 110, 14)
        c.fillStyle = '#ff2e97'
        c.beginPath(); c.arc(386, 130, 12, 0, tau); c.fill()
      } else if (s.kind === 'stage') {
        c.strokeStyle = '#fcee09'
        c.lineWidth = 4
        c.strokeRect(70, 74, 372, 144)
        c.strokeStyle = '#ff2e97'
        c.strokeRect(90, 138, 64, 72)
        c.strokeRect(358, 138, 64, 72)
        c.fillStyle = '#00f5d4'
        c.font = '900 32px monospace'
        c.fillText('IRON M1LF', 166, 132)
        c.fillStyle = '#fcee09'
        c.fillRect(160, 178, 192, 32)
      } else {
        c.strokeStyle = '#ff2e97'
        c.lineWidth = 4
        c.beginPath(); c.arc(256, 142, 66, 0, tau); c.stroke()
        c.strokeStyle = '#00f5d4'
        c.beginPath(); c.arc(256, 142, 42, 0, tau); c.stroke()
        c.fillStyle = '#fcee09'
        c.beginPath()
        c.moveTo(256, 102); c.lineTo(288, 142); c.lineTo(256, 182); c.lineTo(224, 142)
        c.closePath(); c.fill()
      }
      c.restore()
    }
  })
}

export function archiveFloor(c: CanvasRenderingContext2D) {
  c.save()
  c.translate(archive.x, archive.z)
  const pool = c.createRadialGradient(0, 0, 0, 0, 0, 4.52)
  for (const [stop, color] of [
    [0, '#444d5e'], [0.42, '#343b4a'], [0.68, '#282e3b'], [0.86, '#1f242f'], [1, '#141720'],
  ] as const) pool.addColorStop(stop, color)
  c.beginPath()
  c.arc(0, 0, 4.52, 0, tau)
  c.fillStyle = pool
  c.fill()
  function arc(r: number, width: number, color: string, a = 0, b = tau) {
    c.beginPath()
    c.arc(0, 0, r, a, b)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  for (const r of [0.65, 2.26, 3.53, 3.93]) {
    arc(r, 0.024, '#181c26')
    arc(r + 0.02, 0.012, '#fcee09')
  }
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    c.fillStyle = '#2b3240'
    c.fillRect(2.26, -0.01, 1.99, 0.02)
    arc(3.736, 0.187, '#181c26', 0.049, 0.462)
    c.shadowColor = '#00f5d4'
    c.shadowBlur = 24
    arc(3.736, 0.101, i % 3 === 0 ? '#fcee09' : '#00f5d4', 0.067, 0.444)
    c.shadowBlur = 0
    for (const y of [-0.095, 0.095]) {
      c.beginPath()
      c.arc(2.4, y, 0.034, 0, tau)
      c.fill()
    }
    c.fillStyle = '#181c26'
    for (let j = 0; j < 5; j++) c.fillRect(3.1 + j * 0.06, 0.18, 0.032, 0.34)
  }
  function shadow(x: number, z: number, w: number, d: number, yaw: number) {
    c.save()
    c.translate(x, z)
    c.rotate(-yaw)
    c.scale(w, d)
    const fade = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    fade.addColorStop(0, '#0a0d14e0')
    fade.addColorStop(0.55, '#141924a8')
    fade.addColorStop(1, '#14192400')
    c.fillStyle = fade
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  shadow(0, 0, 0.8, 1.59, chairYaw)
  shadow(0, 0, 0.56, 0.56, 0)
  shadow(reader.x - archive.x, reader.z - archive.z, 1.08, 0.7, 0.22)
  c.restore()
}

function canopy({ drum, box, part }: Kit) {
  const dark = '+#181c26'
  const steel = '#343b4a'
  const lamp = '+#fff2b8'
  // Nested drums enclose a recessed turbine above the test rig.
  drum(0, 3.975, 0, 4.47, 0.05, dark, 4.47, 80)
  drum(0, 3.895, 0, 3.94, 0.11, steel, 4.21, 80)
  drum(0, 3.831, 0, 3.77, 0.019, '+#fcee09', 3.77, 80)
  drum(0, 3.81, 0, 3.72, 0.04, dark, 3.72, 80)
  drum(0, 3.76, 0, 2.84, 0.064, steel, 2.98, 80)
  drum(0, 3.718, 0, 2.71, 0.021, '+#00f5d4', 2.71, 80)
  drum(0, 3.697, 0, 2.674, 0.025, '+#232834', 2.674, 80)
  for (let i = 0; i < 48; i++) {
    const a = i * tau / 48
    const major = i % 4 === 0
    box(1.87 * Math.sin(a), 3.65, 1.87 * Math.cos(a), major ? 0.15 : 0.038,
      major ? 0.17 : 0.073, 1.526, major ? dark : '#3f4859', a)
    if (major) {
      box(3.27 * Math.sin(a), 3.793, 3.27 * Math.cos(a), 0.104, 0.079, 0.66, steel, a)
      box(2.37 * Math.sin(a), 3.55, 2.37 * Math.cos(a), 0.047, 0.049, 0.28, i % 8 === 0 ? '+#fcee09' : '+#00f5d4', a)
    }
  }
  drum(0, 3.561, 0, 1.16, 0.263, steel, 1.36, 64)
  drum(0, 3.415, 0, 1.19, 0.052, '+#ff2e97', 1.19, 64)
  drum(0, 3.335, 0, 1.057, 0.12, dark, 1.18, 64)
  drum(0, 3.27, 0, 0.938, 0.04, lamp, 0.938, 64)
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8
    box(0.624 * Math.sin(a), 3.233, 0.624 * Math.cos(a), 0.092, 0.057, 0.69, steel, a)
  }
  drum(0, 3.224, 0, 0.368, 0.084, steel, 0.42, 48)
  drum(0, 3.177, 0, 0.286, 0.024, lamp, 0.286, 48)

  // Deep, rounded inner jambs return the shelves to the open landing.
  for (const s of [-1, 1]) {
    box(s * 1.132, 2, 4.489, 0.272, 4, 0.922, dark)
    box(s * 1.111, 1.424, 4.013, 0.158, 2.848, 0.066, steel)
    box(s * 1.115, 1.43, 3.968, 0.043, 1.951, 0.04, '+#00f5d4')
    box(s * 1.035, 1.415, 4.013, 0.075, 2.83, 0.074, '+#252a34')
    box(s * 1.009, 2.623, 3.969, 0.092, 0.412, 0.05, '+#fcee09')
  }
  box(0, 3.41, 4.47, 2.1, 1.18, 0.81, dark)
  const arch = new T.TorusGeometry(1.009, 0.051, 8, 40, Math.PI).scale(1, 0.52, 1)
  part(arch, '+#fcee09', 0, 2.829, 3.97)
}

export function memoryRoom(scene: T.Scene) {
  const room = new T.Group()
  room.name = 'Tech Vault'
  room.position.set(archive.x, 0, archive.z)
  scene.add(room)
  const details = vaultPanelTexture()
  const frames = holoBlueprintTexture()
  details.colorSpace = frames.colorSpace = T.SRGBColorSpace
  details.anisotropy = frames.anisotropy = 4
  const k = kit(room)
  canopy(k)
  const illuminate = racks(room, k, details)
  k.finish()
  recliner(room)
  const project = cart(room, details, frames)
  let current = -1
  return (selected: number) => {
    if (selected === current) return
    current = selected
    project(selected)
    illuminate(selected)
  }
}

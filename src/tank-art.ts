import * as T from 'three'
import { kit, mount } from './lab-kit'
import { paintFor } from './lab-paint'
import { sampler } from './underground-plan'
import { texture } from './workshop'

export function tankArt(room: T.Group, loader: Pick<T.TextureLoader, 'load'>) {
  function print(name: 'mat' | 'decal' | 'scope') {
    const path = '/artwork/tank-' + name + '.webp'
    if (typeof document === 'undefined') {
      const map = loader.load(path)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 8
      return map
    }
    const map = name === 'mat'
      ? texture(512, 256, (c) => {
          c.fillStyle = '#252a34'
          c.fillRect(0, 0, 512, 256)
          // Cyber-yellow hazard border
          c.strokeStyle = '#fcee09'
          c.lineWidth = 14
          c.strokeRect(12, 12, 488, 232)
          c.fillStyle = '#1b202b'
          for (let x = 28; x < 484; x += 24)
            for (let y = 28; y < 228; y += 24) c.fillRect(x, y, 12, 12)
          c.fillStyle = '#fcee09'
          c.font = '900 28px monospace'
          c.textAlign = 'center'
          c.fillText('TEST BAY // BPS-01', 256, 138)
        })
      : name === 'decal'
        ? texture(256, 256, (c) => {
            c.fillStyle = '#fcee09'
            c.fillRect(0, 0, 256, 256)
            c.fillStyle = '#171b24'
            c.fillRect(0, 24, 256, 48)
            c.fillRect(0, 184, 256, 48)
            c.fillStyle = '#fcee09'
            c.font = '900 24px monospace'
            c.textAlign = 'center'
            c.fillText('COOLANT N2', 128, 56)
            c.fillText('HIGH PRESS', 128, 216)
            c.fillStyle = '#171b24'
            c.font = 'bold 30px monospace'
            c.fillText('BPS-01', 128, 140)
          })
        : texture(256, 256, (c) => {
            c.fillStyle = '#101521'
            c.fillRect(0, 0, 256, 256)
            c.strokeStyle = 'rgba(0,245,212,0.22)'
            c.lineWidth = 1
            for (let i = 0; i <= 256; i += 32) {
              c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke()
              c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke()
            }
            // Faceted crystal resonance reticle
            c.strokeStyle = '#00f5d4'
            c.lineWidth = 3
            c.beginPath(); c.arc(128, 128, 68, 0, Math.PI * 2); c.stroke()
            c.strokeStyle = '#ff2e97'
            c.beginPath()
            c.moveTo(128, 64); c.lineTo(176, 128); c.lineTo(128, 192); c.lineTo(80, 128)
            c.closePath(); c.stroke()
            c.fillStyle = '#fcee09'
            c.font = 'bold 16px monospace'
            c.fillText('ARTIFACT SCAN', 16, 28)
            c.fillText('FREQ: 440.0 Hz', 16, 238)
          })
    map.name = path
    return map
  }

  const mat = mount(room, 'Sampling mat', sampler.x + 0.81, 0, sampler.z, Math.PI / 2 - 0.031)
  const k = kit(mat)
  k.box(0, 0.007, 0, 1.89, 0.014, 0.966, '#111827')
  k.finish()
  const top = new T.Mesh(new T.PlaneGeometry(1.86, 0.93),
    new T.MeshBasicMaterial({ map: print('mat'), color: '#b8d5d9' }))
  top.rotation.x = -Math.PI / 2
  top.position.y = 0.0145
  top.name = 'Rubber tread'
  mat.add(top)

  function mark(parent: T.Group) {
    // Conform the enamel to the bottle, including the edges of the print.
    const wrap = new T.CylinderGeometry(0.165, 0.165, 0.238, 24, 1, true, -0.72, 1.44)
    const decal = new T.Mesh(wrap, paintFor(room)!.shade(print('decal')))
    decal.name = 'Water transfer mark'
    decal.position.y = 0.633
    parent.add(decal)
  }

  function scope(face: T.Group) {
    const scan = new T.Mesh(new T.PlaneGeometry(0.369, 0.369),
      new T.MeshBasicMaterial({ map: print('scope') }))
    scan.name = 'Plankton scan'
    scan.position.set(-0.027, 0.032, 0.136)
    face.add(scan)
  }
  return { mark, scope }
}

export type TankArt = ReturnType<typeof tankArt>

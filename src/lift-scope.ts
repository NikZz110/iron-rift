import * as T from 'three'
import { kit, mount } from './lab-kit'
import { texture } from './workshop'

const mint = '+#00f5d4', gold = '+#fcee09', cyan = '+#00f5d4', magenta = '+#ff2e97'

/**
 * Cyberpunk Portal Reactor Diagnostics & Iron M1LF Band Search Tracker
 * (replaces the old green eye-root-jellyfish botanicScan behind the lift monitor).
 */
function reactorDiagScreen(parent: T.Group) {
  const panel = mount(parent, 'Root scan', 0, 0, 0.012)
  if (typeof document !== 'undefined') {
    const map = texture(512, 512, (c) => {
      c.fillStyle = '#09121a'
      c.fillRect(0, 0, 512, 512)
      // Subtle cyberpunk grid
      c.strokeStyle = 'rgba(0,245,212,0.14)'
      c.lineWidth = 1.5
      for (let i = 0; i <= 512; i += 32) {
        c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.stroke()
        c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke()
      }
      // Header bar
      c.fillStyle = '#fcee09'
      c.fillRect(18, 18, 476, 44)
      c.fillStyle = '#111622'
      c.font = '900 24px monospace'
      c.fillText('RIFT CORE // IRON M1LF SCAN', 34, 48)

      // Top-left: Band search status table (all 5 musicians)
      const band: [string, string, string][] = [
        ['ТАНЯ', 'HUB · READY', '#00f5d4'],
        ['ЛЄНА', 'SECTOR 01', '#fcee09'],
        ['МАКС', 'SECTOR 02', '#fcee09'],
        ['ДЕН', 'SECTOR 03', '#ff9e3d'],
        ['NIKSS', 'CORE LOCK', '#ff2e97'],
      ]
      band.forEach(([name, loc, color], i) => {
        const y = 98 + i * 36
        c.fillStyle = '#131d2b'
        c.fillRect(22, y - 22, 232, 28)
        c.fillStyle = color
        c.fillRect(22, y - 22, 7, 28)
        c.font = 'bold 17px monospace'
        c.fillText(name, 38, y - 2)
        c.fillText(loc, 134, y - 2)
      })

      // Top-right: Portal Crystal Reactor schematic reticle
      c.strokeStyle = '#00f5d4'
      c.lineWidth = 3.5
      c.beginPath(); c.arc(380, 174, 88, 0, Math.PI * 2); c.stroke()
      c.strokeStyle = '#ff2e97'
      c.lineWidth = 2.5
      c.beginPath(); c.arc(380, 174, 54, 0, Math.PI * 2); c.stroke()
      c.fillStyle = 'rgba(0,245,212,0.18)'
      c.beginPath()
      c.moveTo(380, 112); c.lineTo(426, 174); c.lineTo(380, 236); c.lineTo(334, 174); c.closePath()
      c.fill()
      c.strokeStyle = '#fcee09'
      c.lineWidth = 3
      c.stroke()

      // Bottom: 12-band Audio / Portal Harmonic Equalizer
      c.fillStyle = '#00f5d4'
      c.font = 'bold 18px monospace'
      c.fillText('HARMONIC REACTOR EQ · 440Hz', 24, 316)
      for (let i = 0; i < 12; i++) {
        const bh = 38 + Math.abs(Math.sin(i * 0.85 + 0.4)) * 116
        c.fillStyle = i % 3 === 0 ? '#00f5d4' : i % 3 === 1 ? '#fcee09' : '#ff2e97'
        c.fillRect(26 + i * 39, 482 - bh, 28, bh)
      }
    })
    const screen = new T.Mesh(new T.PlaneGeometry(0.58, 0.58), new T.MeshBasicMaterial({ map }))
    panel.add(screen)
  }

  // Animated reticle dot moving across the reactor radar
  const iris = mount(panel, 'Scan pupil', 0.14, 0.08, 0.008)
  const p = kit(iris, true)
  p.part(new T.OctahedronGeometry(0.022, 0), gold, 0, 0, 0)
  p.finish()
  return { plant: panel, iris }
}

// Two independent diagrams behind one curved lens. The crosshair and
// capsule carriage are driven by the same eased travel as the real lift.
export function liftScope(parent: T.Group, x: number, y: number, z: number) {
  const scope = mount(parent, 'Lift scope', x, y, z)
  const k = kit(scope)
  k.box(0, 0, 0, 0.658, 0.658, 0.006, '+#08111a')
  k.finish()
  const { plant, iris } = reactorDiagScreen(scope)

  const transit = mount(scope, 'Transit scan', -0.032, 0, 0.014)
  const t = kit(transit)
  for (const s of [-1, 1]) {
    t.box(s * 0.102, 0, 0, 0.006, 0.402, 0.004, cyan)
    t.box(0, s * 0.212, 0, 0.247, 0.036, 0.004, gold)
    for (let i = -3; i <= 3; i++)
      t.box(i * 0.033, s * 0.212, 0.003, 0.013, 0.016, 0.003, magenta)
  }
  t.finish()

  // Crystal icon inside the lift car indicator (no eyeball!)
  const car = mount(transit, 'Transit car', 0, 0, 0.009)
  const c = kit(car, true)
  for (const s of [-1, 1]) c.box(0, s * 0.054, 0, 0.16, 0.011, 0.006, gold)
  c.part(new T.OctahedronGeometry(0.036, 0), mint, 0, 0, 0)
  c.finish()

  const mark = mount(scope, 'Lift cursor', -0.22, 0, 0.025)
  const m = kit(mark, true)
  m.part(new T.ConeGeometry(0.012, 0.022, 3), gold, 0, 0, 0, 0, Math.PI / 2)
  m.finish()

  const lens = new T.PlaneGeometry(0.615, 0.615, 24, 24)
  const p = lens.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 0.308, v = p.getY(i) / 0.308
    p.setZ(i, 0.032 + 0.029 * (1 - u * u) * (1 - v * v))
  }
  lens.computeVertexNormals()
  const sweep = { value: 0 }
  const glass = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { sweep },
    vertexShader: `
      varying vec2 st;
      varying vec3 eye;
      void main(){
        st = uv;
        eye = (cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      varying vec3 eye;
      uniform float sweep;
      void main(){
        float d = abs(st.y-sweep);
        float ray = .24*(1.-smoothstep(.0,.004,d))+.05*(1.-smoothstep(.0,.048,d));
        float a = st.x + (1.-st.y)*.65 + normalize(eye).x*.091;
        float shine = .18*(1.-smoothstep(.029,.032,abs(a-.216)))
                    + .12*(1.-smoothstep(.005,.007,abs(a-.282)));
        gl_FragColor = vec4(vec3(.0,.96,.83)*ray+vec3(.75,.95,1.)*shine,1.);
      }`,
  })
  scope.add(new T.Mesh(lens, glass))
  return (travel: number, time: number, reduced: boolean) => {
    plant.visible = travel < 0.003
    transit.visible = !plant.visible
    iris.rotation.z = reduced ? 0 : time * 1.4
    iris.position.x = 0.14 + (reduced ? 0 : 0.015 * Math.sin(time * 1.77))
    car.position.y = (travel - 0.5) * 0.24
    mark.position.y = (travel - 0.5) * 0.45
    sweep.value = reduced ? -1 : (time * 0.39) % 1
  }
}

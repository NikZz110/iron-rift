import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { drawAll } from './warmup'
import type { Motion } from './motion'
import { ramp, ink } from './toon'
import { addRockerWristband } from './view-hands'
import { fitLeftHand, IdleGestures, poseIdle } from './idle'
import { Equipment } from './equipment'
import { reservoir } from './reservoir'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mugPosition, type Room } from './layout'
import { t as tr } from './i18n'

const lightNames = ['Daylight', 'Neutral', 'Portal green']
const lightKeys = ['light.daylight', 'light.neutral', 'light.portalGreen'] as const
const mugHome = new T.Vector3().copy(mugPosition)

function finishModels(models: T.Group[]) {
  const paints = new Map<T.Material, T.Material>()
  for (const root of models) {
    const viewRig = root.name === 'ViewRig' || !!root.getObjectByName('CoatSleeve')
    const outlined: T.Mesh[] = []
    root.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      const m = o.material as T.MeshStandardMaterial
      if (!paints.has(m)) {
        if (viewRig && m.name === 'sleeve') {
          // Black leather jacket sleeve with legible cel-shaded folds.
          paints.set(
            m,
            new T.MeshToonMaterial({
              color: '#1e2129',
              emissive: '#090b10',
              gradientMap: ramp,
            }),
          )
        } else if (viewRig && m.name === 'shirt') {
          // Dark cuff under the leather sleeve.
          paints.set(
            m,
            new T.MeshToonMaterial({
              color: '#2b303a',
              emissive: '#0c0f15',
              gradientMap: ramp,
            }),
          )
        } else if (viewRig && m.name === 'shell') {
          // Dark metallic sci-fi gun housing.
          paints.set(
            m,
            new T.MeshToonMaterial({
              color: '#30394a',
              emissive: '#101822',
              gradientMap: ramp,
            }),
          )
        } else if (viewRig && m.name === 'bezel') {
          paints.set(
            m,
            new T.MeshToonMaterial({
              color: '#181e28',
              emissive: '#081014',
              gradientMap: ramp,
            }),
          )
        } else if (viewRig && m.name === 'skin') {
          // Warm, healthy natural skin tone (replacing the pale grey default).
          paints.set(
            m,
            new T.MeshToonMaterial({
              color: '#c98868',
              emissive: '#6e422e',
              gradientMap: ramp,
            }),
          )
        } else if (viewRig && m.name === 'dial') {
          paints.set(
            m,
            new T.MeshToonMaterial({
              color: '#141a22',
              emissive: '#0c4044',
              gradientMap: ramp,
            }),
          )
        } else if (viewRig && (m.name === 'lamp' || m.name === 'panel')) {
          // Neon-turquoise (#00f5d4) sci-fi glow matching the twilight aesthetic.
          paints.set(m, new T.MeshBasicMaterial({ color: '#00f5d4' }))
        } else {
          // Keep the colors legible in the shaded garage.
          const softFill = m.name === 'skin'
          paints.set(
            m,
            m.name === 'panel'
              ? new T.MeshBasicMaterial({ color: m.color })
              : new T.MeshToonMaterial({
                  color: softFill ? m.color.clone().multiplyScalar(0.52) : m.color,
                  gradientMap: ramp,
                  emissive: softFill
                    ? m.color.clone().multiplyScalar(0.43)
                    : m.name === 'lamp'
                      ? '#00f5d4'
                      : '#000000',
                }),
          )
        }
      }
      o.material = paints.get(m)!
      o.receiveShadow = true
      if (
        !/^(Freckle|Crease|Catchlight|Brow|Smile|Iris|Screen|Reservoir|Badge|Coffee|Sensor|Emblem|Lace|Stud|Button|Emitter)/.test(
          o.name,
        )
      )
        outlined.push(o)
    })
    for (const mesh of outlined) mesh.add(new T.Mesh(mesh.geometry, ink))
  }
}

const screenAxis = new T.Vector3(0, 0, 1)

export function poseViewModel(
  rig: T.Group,
  aspect: number,
  bob = 0,
  pulse = 0,
  inspectGun = 0,
  profile = 0,
  front = 0,
) {
  rig.position.set(
    Math.min(0.252, 0.2 * aspect) - 0.15 * inspectGun + 0.04 * front - 0.153 * profile,
    -0.163 + bob + 0.045 * inspectGun + 0.028 * front - 0.004 * profile,
    -0.481 + 0.048 * pulse + 0.107 * inspectGun - 0.165 * front - 0.097 * profile,
  )
  rig.rotation.set(
    0.065 + 0.265 * inspectGun - 0.46 * front - 0.005 * profile,
    0.38 - 0.04 * inspectGun + 2.1 * front - 1.08 * profile,
    -0.025 + 0.375 * inspectGun - 0.29 * front - 0.64 * profile,
    'YXZ',
  )
  // Roll the grip into the side-view pose in camera space.
  rig.rotateOnWorldAxis(screenAxis, 0.4 * profile)
}

// Procedural heavy-metal sci-fi railgun shroud & horizontal plasma core that
// replaces the silhouette of the classic portal gun without breaking animations.
function attachSciFiBarrel(rig: T.Group) {
  const grip = rig.getObjectByName('Grip')
  if (!grip) return (_time: number, _age: number) => {}
  const shroud = new T.Group()
  shroud.name = 'IronRiftBarrel'
  grip.add(shroud)

  const gunmetal = new T.MeshToonMaterial({ color: '#272e3c', emissive: '#0c1018', gradientMap: ramp })
  const darkArmor = new T.MeshToonMaterial({ color: '#171c25', emissive: '#06090f', gradientMap: ramp })
  const steelTrim = new T.MeshToonMaterial({ color: '#4d586e', emissive: '#141924', gradientMap: ramp })
  const neonTurquoise = new T.MeshBasicMaterial({ color: '#00f5d4' })
  const neonMagenta = new T.MeshBasicMaterial({ color: '#ff2e97' })

  const part = (
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    outline = true,
  ) => {
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    if (outline) mesh.add(new T.Mesh(geo, ink))
    shroud.add(mesh)
    return mesh
  }

  // Low-profile top armor cowling replacing the removed vertical bulb.
  part(new RoundedBoxGeometry(0.136, 0.028, 0.156, 2, 0.006), gunmetal, 0, 0.116, -0.135)
  part(new RoundedBoxGeometry(0.088, 0.012, 0.138, 2, 0.003), darkArmor, 0, 0.132, -0.138)
  for (let i = 0; i < 4; i++) {
    part(new T.BoxGeometry(0.142, 0.006, 0.011), steelTrim, 0, 0.123, -0.084 - i * 0.032, false)
  }
  // Magenta twilight accent vents along the upper cowling sides.
  for (const s of [-1, 1]) {
    part(new T.BoxGeometry(0.005, 0.007, 0.114), neonMagenta, s * 0.07, 0.115, -0.136, false)
  }

  // Twin forward railgun prongs & underbarrel stabilizer extending past the front panel.
  for (const s of [-1, 1]) {
    part(new RoundedBoxGeometry(0.024, 0.044, 0.142, 2, 0.004), gunmetal, s * 0.056, 0.08, -0.278)
    part(new RoundedBoxGeometry(0.014, 0.018, 0.154, 2, 0.003), darkArmor, s * 0.068, 0.08, -0.284)
    part(new T.BoxGeometry(0.004, 0.006, 0.118), neonTurquoise, s * 0.043, 0.08, -0.282, false)
  }
  part(new RoundedBoxGeometry(0.064, 0.018, 0.122, 2, 0.004), darkArmor, 0, 0.054, -0.268)
  part(new RoundedBoxGeometry(0.082, 0.012, 0.095, 2, 0.003), darkArmor, 0, 0.105, -0.256)

  // Horizontal glowing turquoise plasma accelerator core inside the open rail channel.
  const coreGeo = new T.CylinderGeometry(0.016, 0.016, 0.128, 20)
  coreGeo.rotateX(Math.PI / 2)
  const core = part(coreGeo, neonTurquoise, 0, 0.081, -0.274, false)

  // Containment rings & muzzle emitter fork at the barrel tip.
  for (const z of [-0.236, -0.278, -0.32]) {
    const ring = new T.TorusGeometry(0.025, 0.005, 8, 20)
    part(ring, steelTrim, 0, 0.081, z, false)
  }
  const muzzleOuter = new T.TorusGeometry(0.036, 0.0075, 8, 24)
  part(muzzleOuter, darkArmor, 0, 0.081, -0.348)
  const muzzleGlow = new T.TorusGeometry(0.028, 0.0038, 8, 24)
  part(muzzleGlow, neonTurquoise, 0, 0.081, -0.351, false)

  // Soft neon-turquoise muzzle glow sprite and dynamic point light.
  const auraCanvas = document.createElement('canvas')
  auraCanvas.width = auraCanvas.height = 128
  const c = auraCanvas.getContext('2d')!
  const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#00f5d4aa')
  grad.addColorStop(0.42, '#00f5d442')
  grad.addColorStop(0.75, '#ff2e971c')
  grad.addColorStop(1, '#00f5d400')
  c.fillStyle = grad
  c.fillRect(0, 0, 128, 128)
  const aura = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(auraCanvas),
      blending: T.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    }),
  )
  aura.position.set(0, 0.081, -0.34)
  aura.scale.set(0.145, 0.145, 1)
  shroud.add(aura)

  const neonGlow = new T.PointLight('#00f5d4', 0.026, 0.38)
  neonGlow.position.set(0, 0.085, -0.31)
  shroud.add(neonGlow)

  return (time: number, age: number) => {
    const charge = Math.exp(-6 * age)
    const hum = 0.5 + 0.5 * Math.sin(time * 5.2)
    core.scale.set(1 + 0.08 * charge, 1 + 0.08 * charge, 1)
    aura.material.opacity = 0.52 + 0.14 * hum + 0.34 * charge
    const scale = 0.14 + 0.015 * hum + 0.045 * charge
    aura.scale.set(scale, scale, 1)
    neonGlow.intensity = 0.024 + 0.008 * hum + 0.036 * charge
  }
}

export async function loadArt(scenes: Record<Room, T.Scene>, _worlds: Record<Room, Motion>) {
  const { garage } = scenes
  const loader = new GLTFLoader()
  const model = async (name: string) => (await loader.loadAsync('/models/' + name + '.glb')).scene
  const [rig, mug, hand] = await Promise.all([
    model('portal-gun'),
    model('mug'),
    model('left-hand'),
  ])
  finishModels([rig, mug])
  const cuff = rig.getObjectByName('Cuff')
  if (cuff) addRockerWristband(cuff)
  const wrist = rig.getObjectByName('Wrist')!
  const arm = rig.getObjectByName('ForearmPivot')!
  const armRest = arm.quaternion.clone()
  const elbow = arm.position.clone()
  const sleeveAxis = arm.getObjectByName('CoatSleeve')!.position.clone().normalize()
  const updateBottle = reservoir(rig)
  const updateBarrel = attachSciFiBarrel(rig)
  const equipment = new Equipment(rig)
  let profile = 0,
    inspectGun = 0,
    front = 0,
    angle = 0
  const lime = new T.Color('#00f5d4'),
    cyan = new T.Color('#ff2e97')
  const turn = new T.Vector2(),
    sway = new T.Vector2()
  garage.add(mug)

  // Render the fitted hand once, even when looking through a live portal.
  const overlay = new T.Scene()
  const lens = new T.PerspectiveCamera(67, 1, 0.01, 2)
  const fill = new T.HemisphereLight('#d9caf5', '#87769e', 2.2)
  const key = new T.DirectionalLight('#ffd7ad', 2.25)
  key.position.set(-2, 3, 1)
  overlay.add(rig, fill, key)
  const idle = new IdleGestures()
  const adjust = fitLeftHand(rig, hand, overlay)
  let interrupted = false
  const lights = garage.children.filter((o) => o instanceof T.Light)
  const base = lights.map((l) => l.intensity)
  const studio = new T.DirectionalLight('white', 0)
  studio.position.set(3, 5, -4)
  garage.add(studio)
  let mode = 0,
    fired = -10,
    inspect = -10,
    last = 0
  let clearView = 0
  let pulse = 0,
    lift = 0
  return {
    equipment,
    get mugRaised() { return lift > 0 },
    interrupt() {
      interrupted = true
    },
    turn(dx: number, dy: number) {
      turn.x = T.MathUtils.clamp(turn.x + dx * 0.001, -0.15, 0.15)
      turn.y = T.MathUtils.clamp(turn.y + dy * 0.001, -0.12, 0.12)
    },
    turnProp(direction: number) {
      angle = T.MathUtils.clamp(angle + Math.sign(direction), -1, 1)
    },
    cycle() {
      mode = (mode + 1) % lightKeys.length
      return tr(lightKeys[mode])
    },
    inspect(time: number, eye: T.Vector3) {
      if (eye.distanceTo(mugHome) > 2.6) return false
      if (time - inspect >= 2.4) inspect = time
      return true
    },
    trigger(time: number) {
      fired = time
    },
    portalOpened(_time: number, _room: Room, _origin: T.Vector3, _opposite?: T.Vector3) {
      // Reserved for future Iron M1LF companions.
    },
    update(
      time: number,
      room: Room,
      camera: T.PerspectiveCamera,
      walking: boolean,
      spill: number[],
      inspecting: boolean,
      grounded: boolean,
      reducedMotion: boolean,
      reading = false,
    ) {
      const seconds = time - last
      last = time
      const green = mode === 2,
        neutral = mode === 1
      lights.forEach((light, i) => {
        light.intensity =
          mode === 0
            ? light.userData.switchedOff
              ? 0
              : base[i]
            : light instanceof T.HemisphereLight
              ? neutral
                ? 2
                : 1.28
              : 0
      })
      studio.intensity = neutral ? 1.9 : green ? 4 : 0
      studio.color.set(green ? '#00f5d4' : '#ffffff')
      key.color.set(green ? '#00f5d4' : neutral ? '#ffffff' : room === 'garage' ? '#ffd9b0' : '#88caff')
      key.intensity = green ? 4 : 2.25
      fill.intensity = green ? 1.35 : 2.2
      if (mode === 0) key.color.lerp(lime, spill[0] ?? 0).lerp(cyan, spill[1] ?? 0)
      // Let the held prop lag behind physical mouse turns, never portal rotations.
      sway.lerp(turn, 1 - Math.exp(-12 * seconds))
      turn.multiplyScalar(Math.exp(-9 * seconds))

      equipment.update(time, seconds, reducedMotion)
      const age = time - fired
      pulse = equipment.portalReady && age < 0.55 ? Math.sin(16 * age) * Math.exp(-8 * age) : 0
      const moving = walking || !grounded || turn.lengthSq() > 0.008 ** 2
      const busy = reading || interrupted || !equipment.portalReady || reducedMotion || inspecting ||
        age < 0.55 || time - inspect < 2.4
      idle.step(seconds, busy, moving)
      interrupted = false
      if (!inspecting) angle = 0
      profile = T.MathUtils.damp(profile, angle < 0 ? 1 : 0, 10, seconds)
      front = T.MathUtils.damp(front, angle > 0 ? 1 : 0, 10, seconds)
      inspectGun = T.MathUtils.damp(inspectGun, inspecting ? 1 : 0, 10, seconds)
      updateBottle(time, age, walking, pulse, inspectGun, sway.x)
      updateBarrel(time, age)
      const manual = 1 - idle.weight
      arm.rotation.set(
        (0.42 * front + 0.15 * profile) * manual,
        (-1.85 * front - 0.93 * profile) * manual,
        0,
        'YXZ',
      )
      arm.quaternion.premultiply(armRest)
      // Let the coat overlap the cuff as the forearm bends during inspection.
      arm.position
        .copy(sleeveAxis)
        .applyQuaternion(arm.quaternion)
        .multiplyScalar((-0.024 * profile - 0.03 * front) * manual)
        .add(elbow)
      wrist.rotation.x = 0.16 * pulse + 0.45 * sway.y
      wrist.rotation.y = 0.34 * sway.x
      wrist.rotation.z = 0.48 * sway.x
      const bob = walking ? 0.008 * Math.sin(time * 10) : 0.0025 * Math.sin(time * 2.3)
      poseViewModel(rig, camera.aspect, bob, pulse, inspectGun * manual, profile * manual, front * manual)
      poseIdle(rig, arm, idle)
      equipment.pose(rig, inspectGun, bob, front - profile)
      // Leave the reader and its projection clear while keeping inspection available.
      const lower = Number(reading && !inspecting)
      clearView = reducedMotion ? lower : T.MathUtils.damp(clearView, lower, 12, seconds)
      rig.position.y -= 0.21 * clearView
      adjust(idle)
      const t = time - inspect
      lift = T.MathUtils.smoothstep(t, 0, 0.45) * (1 - T.MathUtils.smoothstep(t, 1.95, 2.4))
      mug.position.copy(mugHome)
      mug.position.y += lift * 0.45
      mug.rotation.y = 2.2 + Math.PI * 2 * T.MathUtils.smoothstep(t, 0.3, 2.1)
      mug.rotation.z = 0.14 * lift
    },
    get report() {
      const pose = profile > 0.95 ? 'profile' : front > 0.95 ? 'front' : inspectGun > 0.95 ? 'inspecting' : 'ready'
      const item = equipment.selected === 'portal'
        ? idle.active ?? pose
        : equipment.selected + (equipment.running ? ' running' : equipment.pressing ? ' pressing' : '')
      return (
        [
          lightNames[mode],
          lift ? 'lifting' : 'resting',
          pulse ? 'recoil' : 'idle',
          equipment.switching ? 'switching' : item,
        ].join(' / ')
      )
    },
    warmup(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
      drawAll(overlay, () => this.render(renderer, camera))
      // The hidden diagnostic display adds a light. Also draw the opening
      // reach with the actual light count, using an isolated gesture clock.
      const reach = new IdleGestures()
      reach.step(1, false)
      adjust(reach)
      this.render(renderer, camera)
      adjust(idle)
    },
    render(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera, pull = 0) {
      // The hands drop into the slipstream and settle as the exit clears.
      lens.position.y = 0.19 * pull
      lens.rotation.z = 0.12 * pull
      lens.aspect = camera.aspect
      lens.updateProjectionMatrix()
      const clear = renderer.autoClear
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(overlay, lens)
      renderer.autoClear = clear
    },
  }
}
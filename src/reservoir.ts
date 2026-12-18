import * as T from 'three'

// Keep the diagnostic readout on a separate face for inspection (F).
function diagnostic(rig: T.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 312
  const c = canvas.getContext('2d')!
  const bg = c.createRadialGradient(384, 156, 20, 384, 156, 410)
  bg.addColorStop(0, '#133a42')
  bg.addColorStop(1, '#091620')
  c.fillStyle = bg
  c.fillRect(0, 0, 768, 312)
  c.strokeStyle = '#ff2e97'
  c.lineWidth = 10
  c.strokeRect(10, 10, 748, 292)
  c.fillStyle = '#00f5d4'
  c.font = 'bold 76px monospace'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('IRON RIFT', 384, 114)
  c.fillStyle = '#ff5db1'
  c.font = 'bold 54px monospace'
  c.fillText('CORE ONLINE', 384, 212)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const overlay = new T.Mesh(new T.PlaneGeometry(0.098, 0.039), new T.MeshBasicMaterial({ map }))
  overlay.rotation.x = -Math.PI / 2
  overlay.position.y = 0.00155
  rig.getObjectByName('Readout')!.add(overlay)
  const light = new T.PointLight('#00f5d4', 0, 0.14)
  overlay.add(light)
  light.position.set(0, 0, 0.021)
  return (active: boolean) => {
    overlay.visible = active
    light.intensity = active ? 0.004 : 0
  }
}

export function reservoir(rig: T.Group) {
  const bottle = rig.getObjectByName('Reservoir') as T.Mesh | undefined
  const collar = rig.getObjectByName('Collar ring')
  // Hide the iconic vertical top bulb & collar so the device has a brand-new sci-fi silhouette.
  if (bottle) bottle.visible = false
  if (collar) collar.visible = false
  const screen = diagnostic(rig)
  return (_time: number, _age: number, _walking: boolean, _pulse: number, inspect: number, _turn: number) => {
    screen(inspect > 0.68)
  }
}

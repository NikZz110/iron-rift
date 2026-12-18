import * as T from 'three'
import { ink, ramp } from './toon'

export function fitSkin(rig: T.Group, skin: T.Mesh) {
  skin.material = (rig.getObjectByName('Palm') as T.Mesh).material
  const outline = new T.Mesh(skin.geometry, ink)
  outline.morphTargetInfluences = skin.morphTargetInfluences
  skin.add(outline)
}

// Add a studded black leather rocker wristband onto the cuff (right and cloned left).
export function addRockerWristband(cuff: T.Object3D) {
  if (cuff.getObjectByName('RockerWristband')) return
  const band = new T.Group()
  band.name = 'RockerWristband'
  const leather = new T.MeshToonMaterial({
    color: '#181a22',
    emissive: '#07080c',
    gradientMap: ramp,
  })
  const steel = new T.MeshToonMaterial({
    color: '#9aa6b8',
    emissive: '#222834',
    gradientMap: ramp,
  })
  const strapGeo = new T.CylinderGeometry(0.0435, 0.0445, 0.036, 18)
  const strap = new T.Mesh(strapGeo, leather)
  strap.add(new T.Mesh(strapGeo, ink))
  strap.position.y = 0.008
  band.add(strap)

  const studGeo = new T.ConeGeometry(0.0046, 0.0085, 6)
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI * 2) / 8
    const stud = new T.Mesh(studGeo, steel)
    stud.position.set(Math.cos(angle) * 0.045, 0.009, Math.sin(angle) * 0.045)
    stud.rotation.z = -Math.PI / 2
    stud.rotation.order = 'YXZ'
    stud.rotation.y = -angle
    band.add(stud)
  }
  cuff.add(band)
}

// Reuse the fitted right cuff and coat, with local +Y pointing towards the hand.
export function makeSleeve(rig: T.Group) {
  const cuff = rig.getObjectByName('Cuff')!.clone()
  const sleeve = rig.getObjectByName('CoatSleeve')!.clone()
  const forearm = new T.Group()
  forearm.add(cuff, sleeve)
  const length = sleeve.position.length()
  cuff.position.set(0, -0.006, 0)
  sleeve.position.set(0, -length - 0.019, 0)
  cuff.quaternion.identity()
  sleeve.quaternion.identity()
  return forearm
}

import * as T from 'three'

// Active equipment slots. Ready to extend with combat weapons in Sprint 2.
const items = ['portal'] as const
export type Item = (typeof items)[number]
const holsterSeconds = 0.19
const drawSeconds = 0.27

export class Equipment {
  selected: Item = 'portal'
  private shown: Item = 'portal'
  private lowered = 0
  private lastScroll = -Infinity
  private direction = 0
  private wrist: T.Object3D
  private portal: T.Object3D

  constructor(rig: T.Group, _atlas?: T.Texture, _hands?: T.Group) {
    this.wrist = rig.getObjectByName('Wrist')!
    this.portal = rig.getObjectByName('Grip')!
  }

  get switching() {
    return this.selected !== this.shown || this.lowered > 0
  }

  get portalReady() {
    return this.selected === 'portal' && !this.switching
  }

  get running() {
    return false
  }

  get pressing() {
    return false
  }

  scroll(delta: number, timestamp: number) {
    if (items.length <= 1) return false
    const direction = Math.sign(delta)
    // Treat a trackpad's inertial tail as part of the same scroll gesture.
    const repeat = timestamp - this.lastScroll < 120 && direction === this.direction
    this.lastScroll = timestamp
    this.direction = direction
    if (!direction || repeat) return false
    this.selected = items[(items.indexOf(this.selected) + direction + items.length) % items.length]
    this.release()
    return true
  }

  press(_time: number) {
    // Reserved for secondary combat weapons in Sprint 2.
  }

  release() {
    // Reserved for secondary combat weapons in Sprint 2.
  }

  update(_time: number, dt: number, reducedMotion: boolean) {
    // Change meshes only at the bottom of the arc. A reverse scroll can
    // bring the same item straight back up from any point in the draw.
    if (reducedMotion) {
      this.shown = this.selected
      this.lowered = 0
    } else {
      if (this.selected !== this.shown) {
        this.lowered += dt / holsterSeconds
        if (this.lowered >= 1) {
          this.shown = this.selected
          dt = (this.lowered - 1) * holsterSeconds
          this.lowered = 1
        }
      }
      if (this.selected === this.shown) this.lowered = Math.max(0, this.lowered - dt / drawSeconds)
    }

    this.portal.visible = this.shown === 'portal'
    this.wrist.visible = true
  }

  pose(rig: T.Group, _inspection: number, _bob = 0, _angle = 0) {
    const drop = this.lowered
    if (!drop) return
    const settle = 0.065 * Math.sin(Math.PI * 2 * drop) * (1 - drop)
    rig.position.y -= 0.61 * drop ** 2 - 0.14 * settle
    rig.position.x += 0.075 * drop ** 2
    rig.rotation.x -= 0.56 * drop ** 2 - settle
    rig.rotation.z -= 0.31 * T.MathUtils.smoothstep(drop, 0, 1)
  }
}

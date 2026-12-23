import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useAstra } from '../store'
import { objRefs, FOCUS_DIST } from './registry'
import { OBJECT_MAP } from '../data/objects'

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const tmp = new THREE.Vector3()

export default function CameraRig() {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as any
  const camCmd = useAstra((s) => s.camCmd)
  const selected = useAstra((s) => s.selectedObject)
  const mode = useAstra((s) => s.activeMode)
  const anim = useRef<null | { t: number; dur: number; fp: THREE.Vector3; ft: THREE.Vector3; tp: THREE.Vector3; tt: THREE.Vector3 }>(null)
  const focus = useRef<null | { id: string; t: number; dir: THREE.Vector3; dist: number }>(null)
  const prevTarget = useRef(new THREE.Vector3())

  useEffect(() => {
    if (!camCmd || !controls) return
    focus.current = null
    anim.current = {
      t: 0, dur: camCmd.dur,
      fp: camera.position.clone(), ft: controls.target.clone(),
      tp: new THREE.Vector3(...camCmd.pos), tt: new THREE.Vector3(...camCmd.target),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camCmd, controls])

  useEffect(() => {
    if (!controls) return
    if (!selected || mode !== 'explore') { focus.current = null; return }
    const o = objRefs.get(selected)
    if (!o) return
    const radius = (o.userData.radius as number | undefined) ?? 1
    const dist = FOCUS_DIST[selected] ?? radius * 5.2 + 2
    const dir = camera.position.clone().sub(controls.target).normalize()
    if (dir.y < 0.1) dir.y = 0.25
    dir.normalize()
    anim.current = null
    focus.current = { id: selected, t: 0, dir, dist }
    const w = new THREE.Vector3(); o.getWorldPosition(w); prevTarget.current.copy(controls.target)
    void OBJECT_MAP
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, mode, controls])

  useFrame((_, dt) => {
    if (!controls) return
    const a = anim.current
    if (a) {
      a.t += dt
      const k = ease(Math.min(1, a.t / a.dur))
      camera.position.lerpVectors(a.fp, a.tp, k)
      controls.target.lerpVectors(a.ft, a.tt, k)
      if (a.t >= a.dur) anim.current = null
    } else if (focus.current) {
      const f = focus.current
      const o = objRefs.get(f.id)
      if (o) {
        o.getWorldPosition(tmp)
        f.t = Math.min(1, f.t + dt / 1.4)
        const k = ease(f.t)
        if (f.t < 1) {
          const want = tmp.clone().add(f.dir.clone().multiplyScalar(f.dist))
          controls.target.lerp(tmp, 0.12 + 0.2 * k)
          camera.position.lerp(want, 0.05 + 0.15 * k)
        } else {
          const d = tmp.clone().sub(controls.target)
          controls.target.add(d)
          camera.position.add(d)
        }
      }
    }
    controls.update()
  })
  return null
}

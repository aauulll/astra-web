import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { OrbitControls } from '@react-three/drei'
import { useAstra } from '../store'
import Starfield from './Starfield'
import CameraRig from './CameraRig'
import ExploreScene from './ExploreScene'
import DeepSpace from './DeepSpace'
import JourneyScene from './JourneyScene'

function aspectK() {
  const a = window.innerWidth / Math.max(1, window.innerHeight)
  return a < 1 ? Math.min(2.4, 1 / Math.pow(a, 0.85)) : 1
}

function presetFor(filter: string, scale: string): { pos: [number, number, number]; target: [number, number, number] } {
  const k = aspectK()
  let pos: [number, number, number], target: [number, number, number]
  if (filter === 'deep') { target = [6, 0, -4]; pos = [6, 28, 96] }
  else if (scale === 'relative') { target = [0, 0, 0]; pos = [0, 420, 560] }
  else { target = [0, 0, 0]; pos = [0, 38, 66] }
  return { pos: [target[0] + (pos[0] - target[0]) * k, target[1] + (pos[1] - target[1]) * k, target[2] + (pos[2] - target[2]) * k], target }
}

function ModeCamera() {
  const mode = useAstra((s) => s.activeMode)
  const filter = useAstra((s) => s.exploreFilter)
  const scale = useAstra((s) => s.scaleMode)
  const flyTo = useAstra((s) => s.flyTo)
  useEffect(() => {
    if (mode === 'explore' || mode === 'academy') {
      const p = presetFor(mode === 'academy' ? 'solar' : filter, mode === 'academy' ? 'explore' : scale)
      flyTo(p.pos, p.target, 2)
    }
  }, [mode, filter, scale, flyTo])
  return null
}

/** Menggeser pusat render ke kanan agar objek tidak tertutup kartu narasi (desktop, mode Journey). */
function ViewShift() {
  const { camera, size } = useThree()
  const mode = useAstra((s) => s.activeMode)
  const cardOpen = useAstra((s) => s.journeyCardOpen)
  const cur = useRef(0)
  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    const wide = size.width >= 768
    const target = mode === 'journey' && cardOpen && wide ? Math.min(260, size.width * 0.17) : 0
    cur.current += (target - cur.current) * Math.min(1, dt * 6)
    if (Math.abs(cur.current) < 0.5 && target === 0) {
      if (cam.view?.enabled) cam.clearViewOffset()
      return
    }
    cam.setViewOffset(size.width, size.height, -cur.current, 0, size.width, size.height)
  })
  return null
}

export default function Viewport() {
  const mode = useAstra((s) => s.activeMode)
  const setStage = useAstra((s) => s.setJourneyStage)
  const filter = useAstra((s) => s.exploreFilter)
  const box = useRef<HTMLDivElement>(null)

  // Di mode Journey, roda mouse berpindah antar tahap
  useEffect(() => {
    if (mode !== 'journey') return
    const el = box.current
    if (!el) return
    let last = 0
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const now = performance.now()
      if (now - last < 900 || Math.abs(e.deltaY) < 4) return
      last = now
      setStage(useAstra.getState().journeyStage + (e.deltaY > 0 ? 1 : -1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [mode, setStage])

  const initial = presetFor('solar', 'explore')
  return (
    <div ref={box} className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 20%, #0A0F24 0%, #03050C 70%)' }}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: initial.pos, fov: 50, near: 0.05, far: 60000 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => { if (useAstra.getState().selectedObject) useAstra.getState().selectObject(null) }}
      >
        <color attach="background" args={['#03050C']} />
        <Suspense fallback={null}>
          <Starfield />
          <OrbitControls makeDefault enableDamping dampingFactor={0.07} enableZoom={mode !== 'journey'} minDistance={0.8} maxDistance={4000} rotateSpeed={0.6} zoomSpeed={0.8} />
          <CameraRig />
          <ViewShift />
          <ModeCamera />
          {mode === 'journey' ? <JourneyScene /> : filter === 'deep' && mode === 'explore' ? <DeepSpace /> : <ExploreScene />}
        </Suspense>
      </Canvas>
    </div>
  )
}

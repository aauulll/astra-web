import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { PLANETS, SUN, SUN_RADIUS, type CelestialObject } from '../data/objects'
import { useAstra } from '../store'
import { planetTexture, glowTexture, ringTexture } from '../lib/textures'
import { atmosphereMaterial } from './materials'
import { objRefs, sim } from './registry'
import { mulberry32 } from '../lib/noise'

const ATMO: Record<string, string> = { earth: '#5aa7ff', venus: '#f3d9a0', mars: '#e08a62', jupiter: '#e7c9a4', saturn: '#efe0b0', uranus: '#9fe8ee', neptune: '#5f86ff' }

function Label({ o, y }: { o: CelestialObject; y: number }) {
  const selected = useAstra((s) => s.selectedObject)
  const select = useAstra((s) => s.selectObject)
  return (
    <Html position={[0, y, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'auto' }}>
      <button
        className="label-chip"
        style={selected === o.id ? { borderColor: '#06B6D4', color: '#fff', background: 'rgba(6,182,212,.25)' } : undefined}
        onClick={() => select(o.id)}
      >
        {o.name}
      </button>
    </Html>
  )
}

function Sun() {
  const ref = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.Mesh>(null)
  const tex = useMemo(() => planetTexture('sun'), [])
  const glow = useMemo(() => glowTexture(), [])
  const select = useAstra((s) => s.selectObject)
  useEffect(() => {
    if (ref.current) { ref.current.userData.radius = SUN_RADIUS; objRefs.set('sun', ref.current) }
    return () => { objRefs.delete('sun') }
  }, [])
  useFrame((_, dt) => { if (mesh.current) mesh.current.rotation.y += dt * 0.05 })
  return (
    <group ref={ref}>
      <mesh ref={mesh} onClick={(e) => { if (e.delta > 4) return; e.stopPropagation(); select('sun') }}>
        <sphereGeometry args={[SUN_RADIUS, 64, 64]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <sprite scale={[SUN_RADIUS * 5, SUN_RADIUS * 5, 1]}><spriteMaterial map={glow} color="#ffb347" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <sprite scale={[SUN_RADIUS * 11, SUN_RADIUS * 11, 1]}><spriteMaterial map={glow} color="#ff7a1a" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <pointLight intensity={3.2} decay={0} color="#fff1dc" />
      <Label o={SUN} y={SUN_RADIUS + 1.2} />
    </group>
  )
}

function Planet({ o, hash }: { o: CelestialObject; hash: number }) {
  const orb = o.orbit!
  const group = useRef<THREE.Group>(null)
  const body = useRef<THREE.Mesh>(null)
  const moon = useRef<THREE.Mesh>(null)
  const curR = useRef(orb.exploreR)
  const select = useAstra((s) => s.selectObject)
  const tex = useMemo(() => planetTexture(o.kind), [o.kind])
  const atmo = useMemo(() => (ATMO[o.id] ? atmosphereMaterial(ATMO[o.id], o.id === 'earth' ? 3 : 4, o.id === 'earth' ? 1.4 : 0.9) : null), [o.id])
  const ringGeo = useMemo(() => {
    if (o.id !== 'saturn') return null
    const g = new THREE.RingGeometry(orb.radius * 1.3, orb.radius * 2.35, 128, 1)
    const p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i))
      uv.setXY(i, (r - orb.radius * 1.3) / (orb.radius * 1.05), 0.5)
    }
    return g
  }, [o.id, orb.radius])
  const ringTex = useMemo(() => (o.id === 'saturn' ? ringTexture() : null), [o.id])
  const orbitLine = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a))) }
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6b7fb3, transparent: true, opacity: 0.28, depthWrite: false }))
  }, [])
  const phase = hash * Math.PI * 2

  useEffect(() => {
    if (group.current) { group.current.userData.radius = orb.radius; objRefs.set(o.id, group.current) }
    return () => { objRefs.delete(o.id) }
  }, [o.id, orb.radius])

  useFrame((_, dt) => {
    const st = useAstra.getState()
    const target = st.scaleMode === 'explore' ? orb.exploreR : orb.au * 10
    curR.current += (target - curR.current) * Math.min(1, dt * 2.6)
    const ang = phase + (Math.PI * 2 * sim.t) / orb.periodYears
    group.current?.position.set(Math.cos(ang) * curR.current, 0, Math.sin(ang) * curR.current)
    orbitLine.scale.setScalar(curR.current)
    const sel = st.selectedObject === o.id
    ;(orbitLine.material as THREE.LineBasicMaterial).opacity = sel ? 0.8 : 0.28
    ;(orbitLine.material as THREE.LineBasicMaterial).color.set(sel ? 0x06b6d4 : 0x6b7fb3)
    if (body.current) body.current.rotation.y += dt * st.speed * Math.sign(orb.spinHours) * Math.min(2, 9 / Math.abs(orb.spinHours) + 0.15)
    if (moon.current) {
      const ma = sim.t * Math.PI * 2 / 0.0748
      moon.current.position.set(Math.cos(ma) * orb.radius * 2.4, 0, Math.sin(ma) * orb.radius * 2.4)
    }
  })

  return (
    <>
      <primitive object={orbitLine} />
      <group ref={group}>
        <group rotation={[0, 0, orb.tilt]}>
          <mesh ref={body} onClick={(e) => { if (e.delta > 4) return; e.stopPropagation(); select(o.id) }}>
            <sphereGeometry args={[orb.radius, 48, 48]} />
            <meshStandardMaterial map={tex} roughness={1} metalness={0} />
          </mesh>
          {atmo && <mesh scale={1.14} material={atmo}><sphereGeometry args={[orb.radius, 48, 48]} /></mesh>}
          {ringGeo && ringTex && (
            <mesh geometry={ringGeo} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
              <meshBasicMaterial map={ringTex} transparent side={THREE.DoubleSide} depthWrite={false} color="#eadfc4" />
            </mesh>
          )}
        </group>
        {o.id === 'earth' && (
          <mesh ref={moon}><sphereGeometry args={[orb.radius * 0.27, 20, 20]} /><meshStandardMaterial color="#b9b6b0" roughness={1} /></mesh>
        )}
        {/* area klik transparan agar planet kecil mudah dipilih */}
        <mesh onClick={(e) => { if (e.delta > 4) return; e.stopPropagation(); select(o.id) }}>
          <sphereGeometry args={[Math.max(orb.radius * 1.6, 0.7), 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
        <Label o={o} y={orb.radius * (o.id === 'saturn' ? 2.5 : 1.3) + 0.6} />
      </group>
    </>
  )
}

function Belt() {
  const group = useRef<THREE.Group>(null)
  const cur = useRef(20.9)
  const geo = useMemo(() => {
    const rnd = mulberry32(5), n = 2600, pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = 0.9 + rnd() * 0.2
      pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = (rnd() - 0.5) * 0.03; pos[i * 3 + 2] = Math.sin(a) * r
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); return g
  }, [])
  useFrame((_, dt) => {
    const t = useAstra.getState().scaleMode === 'explore' ? 20.9 : 27
    cur.current += (t - cur.current) * Math.min(1, dt * 2.6)
    group.current?.scale.setScalar(cur.current)
    if (group.current) group.current.rotation.y += dt * 0.01 * useAstra.getState().speed
  })
  return (
    <group ref={group}>
      <points geometry={geo}><pointsMaterial color="#a89c8a" size={1.4} sizeAttenuation={false} transparent opacity={0.7} depthWrite={false} /></points>
    </group>
  )
}

/** Jam simulasi: 1x = 1 tahun Bumi per 40 detik. */
function SimClock() {
  useFrame((_, dt) => {
    const sp = useAstra.getState().speed
    sim.t += (dt / 40) * sp
  })
  return null
}

export default function ExploreScene() {
  return (
    <>
      <SimClock />
      <ambientLight intensity={0.16} />
      <Sun />
      <Belt />
      {PLANETS.map((p, i) => <Planet key={p.id} o={p} hash={(i * 0.37 + 0.11) % 1} />)}
    </>
  )
}

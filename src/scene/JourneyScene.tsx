import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useAstra } from '../store'
import { planetTexture, glowTexture, ringTexture } from '../lib/textures'
import { atmosphereMaterial } from './materials'
import { PLANETS } from '../data/objects'
import { mulberry32 } from '../lib/noise'

export const STAGE_X = [0, 100, 300, 700, 1400, 3000, 8000]
export const STAGE_CAM: { pos: [number, number, number]; target: [number, number, number] }[] = [
  { pos: [0, 9, 34], target: [0, 0, 0] },
  { pos: [100, 62, 118], target: [100, 0, 0] },
  { pos: [300, 52, 92], target: [300, 0, 0] },
  { pos: [700, 220, 430], target: [700, 0, 0] },
  { pos: [1437, 60, 290], target: [1437, 0, -12] },
  { pos: [3000, 330, 470], target: [3000, 0, 0] },
  { pos: [8000, 760, 1150], target: [8000, 0, 0] },
]

const Chip = ({ y = 0, x = 0, children }: { y?: number; x?: number; children: React.ReactNode }) => (
  <Html position={[x, y, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
    <span className="label-chip" style={{ cursor: 'default' }}>{children}</span>
  </Html>
)

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const

function Seg({ a, b, color = '#06B6D4' }: { a: [number, number, number]; b: [number, number, number]; color?: string }) {
  const obj = useMemo(() => new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), new THREE.LineDashedMaterial({ color, dashSize: 4, gapSize: 3, transparent: true, opacity: 0.7 })), [a, b, color])
  useEffect(() => { obj.computeLineDistances() }, [obj])
  return <primitive object={obj} />
}

function Ring({ r, color = '#6b7fb3', op = 0.4 }: { r: number; color?: string; op?: number }) {
  const obj = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 200; i++) { const a = (i / 200) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)) }
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }))
  }, [r, color, op])
  return <primitive object={obj} />
}

/* ---------- Tahap 0: Bumi & satelit ---------- */
function Stage0() {
  const earth = useRef<THREE.Mesh>(null)
  const iss = useRef<THREE.Group>(null)
  const geo = useRef<THREE.Group>(null)
  const mid = useRef<THREE.Group>(null)
  const tex = useMemo(() => planetTexture('earth'), [])
  const atmo = useMemo(() => atmosphereMaterial('#5aa7ff', 3, 1.4), [])
  const glow = useMemo(() => glowTexture(), [])
  useFrame((_, dt) => {
    const t = performance.now() / 1000
    if (earth.current) earth.current.rotation.y += dt * 0.05
    if (iss.current) iss.current.rotation.y = t * 0.9
    if (mid.current) mid.current.rotation.y = t * 0.2
    if (geo.current) geo.current.rotation.y = 0.5 + t * 0.0
  })
  return (
    <group>
      <mesh ref={earth}><sphereGeometry args={[3, 64, 64]} /><meshStandardMaterial map={tex} roughness={1} /></mesh>
      <mesh scale={1.14} material={atmo}><sphereGeometry args={[3, 48, 48]} /></mesh>
      <directionalLight position={[40, 20, 30]} intensity={2.6} />
      <Ring r={3.2} color="#06B6D4" op={0.5} />
      <Ring r={19.8} color="#8B5CF6" op={0.6} />
      <group ref={iss} rotation={[0.9, 0, 0]}><Ring r={3.2} color="#06B6D4" op={0.0} /><mesh position={[3.2, 0, 0]}><boxGeometry args={[0.18, 0.06, 0.4]} /><meshBasicMaterial color="#fff" /></mesh>
        <sprite position={[3.2, 0, 0]} scale={[1, 1, 1]}><spriteMaterial map={glow} color="#7de8ff" {...additive} /></sprite></group>
      <group ref={mid} rotation={[0.3, 0, 0.5]}>
        {[0, 2.1, 4.2].map((a, i) => (
          <sprite key={i} position={[Math.cos(a) * 8, 0, Math.sin(a) * 8]} scale={[0.9, 0.9, 1]}><spriteMaterial map={glow} color="#c4b5fd" {...additive} /></sprite>
        ))}
      </group>
      <group ref={geo}>
        <sprite position={[19.8, 0, 0]} scale={[1.8, 1.8, 1]}><spriteMaterial map={glow} color="#e9d5ff" {...additive} /></sprite>
        <Chip y={1.8} x={19.8}>Geostasioner · 35.786 km</Chip>
      </group>
      <Chip y={4.6}>Bumi · Ø 12.742 km</Chip>
      <Chip y={-4.2} x={6.2}>ISS · ±400 km</Chip>
    </group>
  )
}

/* ---------- Tahap 1: Bulan ---------- */
function Stage1() {
  const moon = useRef<THREE.Group>(null)
  const tex = useMemo(() => planetTexture('earth'), [])
  const mtex = useMemo(() => planetTexture('rock-grey'), [])
  useFrame(() => { if (moon.current) moon.current.rotation.y = -performance.now() / 1000 * 0.12 })
  return (
    <group>
      <directionalLight position={[-100, 60, 80]} intensity={2.6} />
      <mesh><sphereGeometry args={[1.6, 48, 48]} /><meshStandardMaterial map={tex} roughness={1} /></mesh>
      <Ring r={97} color="#06B6D4" op={0.45} />
      <group ref={moon}>
        <mesh position={[97, 0, 0]}><sphereGeometry args={[0.44, 32, 32]} /><meshStandardMaterial map={mtex} roughness={1} /></mesh>
        <Chip x={97} y={2.2}>Bulan · 384.400 km</Chip>
      </group>
      <Chip y={3.4}>Bumi</Chip>
    </group>
  )
}

/* ---------- Tahap 2: Tata surya ---------- */
function Stage2() {
  const refs = useRef<(THREE.Group | null)[]>([])
  const glow = useMemo(() => glowTexture(), [])
  const rtex = useMemo(() => ringTexture(), [])
  const belt = useMemo(() => {
    const rnd = mulberry32(8), n = 1800, pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { const a = rnd() * 7, r = 20 + rnd() * 3.5; pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = (rnd() - .5) * .5; pos[i * 3 + 2] = Math.sin(a) * r }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); return g
  }, [])
  const tex = useMemo(() => PLANETS.map((p) => planetTexture(p.kind)), [])
  useFrame(() => {
    const t = performance.now() / 1000
    PLANETS.forEach((p, i) => {
      const g = refs.current[i]; if (!g) return
      const a = i * 1.3 + (t * 2 * Math.PI) / (p.orbit!.periodYears * 40) * 6
      const r = p.orbit!.exploreR * 0.95 + 5
      g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r)
    })
  })
  return (
    <group>
      <mesh><sphereGeometry args={[2.4, 40, 40]} /><meshBasicMaterial map={planetTexture('sun')} toneMapped={false} /></mesh>
      <sprite scale={[16, 16, 1]}><spriteMaterial map={glow} color="#ffb347" opacity={0.9} {...additive} /></sprite>
      <pointLight intensity={3} decay={0} />
      <ambientLight intensity={0.18} />
      <points geometry={belt}><pointsMaterial color="#a89c8a" size={1.3} sizeAttenuation={false} transparent opacity={0.7} depthWrite={false} /></points>
      {PLANETS.map((p, i) => (
        <group key={p.id}>
          <Ring r={p.orbit!.exploreR * 0.95 + 5} op={0.25} />
          <group ref={(el) => { refs.current[i] = el }}>
            <mesh><sphereGeometry args={[Math.max(0.5, p.orbit!.radius * 0.8), 24, 24]} /><meshStandardMaterial map={tex[i]} roughness={1} /></mesh>
            {p.id === 'saturn' && <mesh rotation={[Math.PI / 2 - 0.2, 0, 0]}><ringGeometry args={[1.5, 2.7, 64]} /><meshBasicMaterial map={rtex} transparent side={THREE.DoubleSide} depthWrite={false} color="#eadfc4" /></mesh>}
          </group>
        </group>
      ))}
      <Chip y={4}>Matahari</Chip>
      <Chip x={21.5} y={3}>Sabuk Asteroid</Chip>
      <Chip x={0} y={-47}>Neptunus · 30 AU</Chip>
    </group>
  )
}

/* ---------- Tahap 3: Kuiper & Oort ---------- */
function Stage3() {
  const glow = useMemo(() => glowTexture(), [])
  const { kuiper, oort } = useMemo(() => {
    const rnd = mulberry32(21)
    const nk = 3500, pk = new Float32Array(nk * 3)
    for (let i = 0; i < nk; i++) { const a = rnd() * 7, r = 30 + rnd() * 22; pk[i * 3] = Math.cos(a) * r; pk[i * 3 + 1] = (rnd() - .5) * 5; pk[i * 3 + 2] = Math.sin(a) * r }
    const no = 7000, po = new Float32Array(no * 3)
    for (let i = 0; i < no; i++) {
      const u = rnd() * 2 - 1, a = rnd() * 7, s = Math.sqrt(1 - u * u), r = 250 + rnd() * 90
      po[i * 3] = Math.cos(a) * s * r; po[i * 3 + 1] = u * r; po[i * 3 + 2] = Math.sin(a) * s * r
    }
    const mk = (p: Float32Array) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g }
    return { kuiper: mk(pk), oort: mk(po) }
  }, [])
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.01 })
  return (
    <group ref={g}>
      <sprite scale={[26, 26, 1]}><spriteMaterial map={glow} color="#ffcf80" {...additive} /></sprite>
      <Ring r={30} color="#06B6D4" op={0.5} />
      <points geometry={kuiper}><pointsMaterial map={glow} color="#9fd8ff" size={2.2} sizeAttenuation={false} {...additive} opacity={0.8} /></points>
      <points geometry={oort}><pointsMaterial map={glow} color="#c9b8ff" size={1.8} sizeAttenuation={false} {...additive} opacity={0.65} /></points>
      <Chip y={10}>Matahari</Chip>
      <Chip x={45} y={7}>Sabuk Kuiper · 30–50 AU</Chip>
      <Chip x={0} y={330}>Awan Oort · hingga ±100.000 AU</Chip>
    </group>
  )
}

/* ---------- Tahap 4: Proxima ---------- */
function Stage4() {
  const glow = useMemo(() => glowTexture(), [])
  const near = useMemo(() => {
    const rnd = mulberry32(44), n = 500, p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { p[i * 3] = (rnd() - 0.2) * 420; p[i * 3 + 1] = (rnd() - 0.5) * 260; p[i * 3 + 2] = (rnd() - 0.5) * 300 }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g
  }, [])
  const ab = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (ab.current) ab.current.rotation.y += dt * 0.6 })
  const P: [number, number, number] = [124, -3, -22]
  return (
    <group>
      <points geometry={near}><pointsMaterial map={glow} color="#cfe3ff" size={2} sizeAttenuation={false} {...additive} opacity={0.7} /></points>
      <mesh><sphereGeometry args={[1.0, 32, 32]} /><meshBasicMaterial color="#ffe08a" toneMapped={false} /></mesh>
      <sprite scale={[9, 9, 1]}><spriteMaterial map={glow} color="#ffd36b" {...additive} /></sprite>
      <Chip y={4}>Matahari</Chip>
      <group position={[118, 5, -26]}>
        <group ref={ab}>
          <mesh position={[1.4, 0, 0]}><sphereGeometry args={[1.1, 24, 24]} /><meshBasicMaterial color="#fff0a8" toneMapped={false} /></mesh>
          <mesh position={[-1.7, 0, 0]}><sphereGeometry args={[0.85, 24, 24]} /><meshBasicMaterial color="#ffb14d" toneMapped={false} /></mesh>
        </group>
        <sprite scale={[11, 11, 1]}><spriteMaterial map={glow} color="#ffcf70" {...additive} /></sprite>
        <Chip y={5}>α Centauri A & B</Chip>
      </group>
      <mesh position={P}><sphereGeometry args={[0.3, 20, 20]} /><meshBasicMaterial color="#ff5a3c" toneMapped={false} /></mesh>
      <sprite position={P} scale={[6, 6, 1]}><spriteMaterial map={glow} color="#ff4a2a" {...additive} /></sprite>
      <Html position={[P[0], P[1] - 4, P[2]]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}><span className="label-chip" style={{ cursor: 'default', borderColor: '#ff7a5a' }}>Proxima Centauri</span></Html>
      <Seg a={[0, 0, 0]} b={P} />
      <Chip x={62} y={-9}>4,24 tahun cahaya</Chip>
    </group>
  )
}

/* ---------- Tahap 5: Bima Sakti ---------- */
function Stage5() {
  const glow = useMemo(() => glowTexture(), [])
  const g = useRef<THREE.Group>(null)
  const geo = useMemo(() => {
    const rnd = mulberry32(61), n = 26000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3)
    const inner = new THREE.Color('#ffe2b0'), outer = new THREE.Color('#6f93ff'), pink = new THREE.Color('#ff9bd0')
    for (let i = 0; i < n; i++) {
      let x: number, y: number, z: number, c: THREE.Color
      if (i < 5000) { // bulge
        const r = Math.pow(rnd(), 1.8) * 55, a = rnd() * 7, b = Math.acos(rnd() * 2 - 1)
        x = Math.cos(a) * Math.sin(b) * r; y = Math.cos(b) * r * 0.55; z = Math.sin(a) * Math.sin(b) * r; c = inner.clone().multiplyScalar(0.9)
      } else { // lengan spiral (4 lengan, spiral logaritmik)
        const t = Math.pow(rnd(), 0.8), arm = i % 4
        const r = 25 + t * 275, a = arm * (Math.PI / 2) + Math.log(r / 25) * 2.6 + (rnd() - 0.5) * (0.5 + 0.2 * (1 - t))
        x = Math.cos(a) * r; z = Math.sin(a) * r; y = (rnd() - 0.5) * 9 * (1.1 - t * 0.7)
        c = inner.clone().lerp(outer, t); if (rnd() < 0.08) c = pink.clone()
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
      const b = 0.4 + rnd() * 0.6; col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo
  }, [])
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.02 })
  const sunAng = 1.9, sunR = 156
  return (
    <group rotation={[0.35, 0, 0.1]}>
      <group ref={g}>
        <points geometry={geo}><pointsMaterial map={glow} vertexColors size={2.2} sizeAttenuation={false} {...additive} opacity={0.9} /></points>
        <sprite scale={[130, 130, 1]}><spriteMaterial map={glow} color="#ffd9a0" {...additive} opacity={0.85} /></sprite>
        <sprite scale={[420, 420, 1]}><spriteMaterial map={glow} color="#6f8cff" {...additive} opacity={0.14} /></sprite>
        <group position={[Math.cos(sunAng) * sunR, 0, Math.sin(sunAng) * sunR]}>
          <sprite scale={[14, 14, 1]}><spriteMaterial map={glow} color="#7dffe8" {...additive} /></sprite>
          <Html position={[0, 20, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}><span className="label-chip" style={{ cursor: 'default', borderColor: '#06B6D4', color: '#a5f3fc' }}>Anda di sini · ±26.000 ly dari pusat</span></Html>
        </group>
        <Chip y={52}>Pusat galaksi · Sgr A*</Chip>
      </group>
    </group>
  )
}

/* ---------- Tahap 6: Jaring kosmik ---------- */
function Stage6() {
  const glow = useMemo(() => glowTexture(), [])
  const g = useRef<THREE.Group>(null)
  const { geo, nodes } = useMemo(() => {
    const rnd = mulberry32(90)
    const nodes: THREE.Vector3[] = Array.from({ length: 130 }, () => {
      const r = Math.cbrt(rnd()) * 650, a = rnd() * 7, b = Math.acos(rnd() * 2 - 1)
      return new THREE.Vector3(Math.cos(a) * Math.sin(b) * r, Math.cos(b) * r * 0.8, Math.sin(a) * Math.sin(b) * r)
    })
    const pts: number[] = [], cols: number[] = []
    const c1 = new THREE.Color('#9db4ff'), c2 = new THREE.Color('#c4a1ff'), c3 = new THREE.Color('#ffd6a8')
    nodes.forEach((n, i) => {
      const dists = nodes.map((m, j) => ({ j, d: n.distanceTo(m) })).filter((x) => x.j !== i).sort((a, b) => a.d - b.d).slice(0, 3)
      dists.forEach(({ j }) => {
        const m = nodes[j]
        for (let k = 0; k < 90; k++) {
          const t = rnd(); const p = n.clone().lerp(m, t)
          p.add(new THREE.Vector3((rnd() - .5) * 22, (rnd() - .5) * 22, (rnd() - .5) * 22))
          pts.push(p.x, p.y, p.z)
          const c = rnd() < 0.15 ? c3 : rnd() < 0.5 ? c1 : c2; const b = 0.35 + rnd() * 0.65
          cols.push(c.r * b, c.g * b, c.b * b)
        }
      })
      for (let k = 0; k < 120; k++) {
        const p = n.clone().add(new THREE.Vector3((rnd() - .5) * 40, (rnd() - .5) * 40, (rnd() - .5) * 40))
        pts.push(p.x, p.y, p.z); cols.push(1 * 0.9, 0.85 * 0.9, 0.7 * 0.9)
      }
    })
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
    return { geo, nodes }
  }, [])
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.012 })
  return (
    <group ref={g}>
      <points geometry={geo}><pointsMaterial map={glow} vertexColors size={2} sizeAttenuation={false} {...additive} opacity={0.85} /></points>
      {nodes.slice(0, 40).map((n, i) => <sprite key={i} position={n} scale={[60, 60, 1]}><spriteMaterial map={glow} color="#8fa8ff" {...additive} opacity={0.18} /></sprite>)}
      <sprite scale={[26, 26, 1]}><spriteMaterial map={glow} color="#7dffe8" {...additive} /></sprite>
      <Html position={[0, 34, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}><span className="label-chip" style={{ cursor: 'default', borderColor: '#06B6D4', color: '#a5f3fc' }}>Bima Sakti (titik ini)</span></Html>
      <Chip x={380} y={120}>Filamen & gugus galaksi</Chip>
      <Chip x={-420} y={-80}>Void (ruang hampa raksasa)</Chip>
    </group>
  )
}

export default function JourneyScene() {
  const stage = useAstra((s) => s.journeyStage)
  const flyTo = useAstra((s) => s.flyTo)
  const first = useRef(true)
  useEffect(() => {
    const c = STAGE_CAM[stage]
    flyTo(c.pos, c.target, first.current ? 1.2 : 2.8)
    first.current = false
  }, [stage, flyTo])
  const show = (i: number) => Math.abs(stage - i) <= 1
  const comps = [Stage0, Stage1, Stage2, Stage3, Stage4, Stage5, Stage6]
  return (
    <>
      <ambientLight intensity={0.22} />
      {comps.map((C, i) => (show(i) ? <group key={i} position={[STAGE_X[i], 0, 0]}><C /></group> : null))}
    </>
  )
}

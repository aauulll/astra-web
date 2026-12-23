import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { DEEP, type CelestialObject } from '../data/objects'
import { useAstra } from '../store'
import { glowTexture } from '../lib/textures'
import { diskMaterial, beamMaterial } from './materials'
import { objRefs } from './registry'
import { mulberry32 } from '../lib/noise'

function Wrap({ o, pos, hit, children, labelY }: { o: CelestialObject; pos: [number, number, number]; hit: number; labelY: number; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const select = useAstra((s) => s.selectObject)
  const selected = useAstra((s) => s.selectedObject)
  useEffect(() => {
    if (ref.current) { ref.current.userData.radius = hit; objRefs.set(o.id, ref.current) }
    return () => { objRefs.delete(o.id) }
  }, [o.id, hit])
  return (
    <group ref={ref} position={pos}>
      {children}
      <mesh onClick={(e) => { if (e.delta > 4) return; e.stopPropagation(); select(o.id) }}>
        <sphereGeometry args={[hit, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      <Html position={[0, labelY, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'auto' }}>
        <button className="label-chip" style={selected === o.id ? { borderColor: '#06B6D4', color: '#fff', background: 'rgba(6,182,212,.25)' } : undefined} onClick={() => select(o.id)}>{o.name}</button>
      </Html>
    </group>
  )
}

function lensTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512
  const g = c.getContext('2d')!
  g.globalCompositeOperation = 'lighter'
  const cx = 256, cy = 256
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = `rgba(255,${190 + i * 8},${110 + i * 12},${0.5 - i * 0.06})`
    g.lineWidth = 3 + i * 3
    g.beginPath(); g.arc(cx, cy, 118 + i * 0.6, 0, Math.PI * 2); g.stroke()
  }
  // busur cakram yang terlensa (atas dan bawah bayangan)
  for (let i = 0; i < 10; i++) {
    g.strokeStyle = `rgba(255,${150 + i * 9},80,${0.22})`
    g.lineWidth = 5
    g.beginPath(); g.ellipse(cx, cy - 4, 120 + i * 9, 64 + i * 5, 0, Math.PI * 1.04, Math.PI * 1.96); g.stroke()
    g.beginPath(); g.ellipse(cx, cy + 4, 120 + i * 9, 48 + i * 4, 0, Math.PI * 0.04, Math.PI * 0.96); g.stroke()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}

function BlackHole({ o }: { o: CelestialObject }) {
  const disk = useMemo(() => diskMaterial(1.7, 6.2), [])
  const lens = useMemo(() => lensTexture(), [])
  const glow = useMemo(() => glowTexture(), [])
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => { disk.uniforms.uTime.value += dt; if (g.current) g.current.rotation.y += dt * 0.05 })
  return (
    <Wrap o={o} pos={[-46, 2, 8]} hit={7} labelY={8}>
      <group ref={g} rotation={[0.2, 0, 0.1]}>
        <mesh rotation={[-Math.PI / 2 + 0.12, 0, 0]} material={disk}><ringGeometry args={[1.7, 6.2, 128, 1]} /></mesh>
      </group>
      <mesh><sphereGeometry args={[1.55, 48, 48]} /><meshBasicMaterial color="#000" /></mesh>
      <sprite scale={[8.2, 8.2, 1]}><spriteMaterial map={lens} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <sprite scale={[22, 22, 1]}><spriteMaterial map={glow} color="#ff8a2a" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </Wrap>
  )
}

function Orion({ o }: { o: CelestialObject }) {
  const glow = useMemo(() => glowTexture(), [])
  const g = useRef<THREE.Group>(null)
  const { blobs, dust } = useMemo(() => {
    const rnd = mulberry32(31)
    const cols = ['#ff5ca8', '#ff8a5c', '#a855f7', '#4f8cff', '#ff3d7f', '#ffb3d1']
    const blobs = Array.from({ length: 22 }, () => ({
      p: [(rnd() - 0.5) * 14, (rnd() - 0.5) * 8, (rnd() - 0.5) * 12] as [number, number, number],
      s: 6 + rnd() * 11, c: cols[Math.floor(rnd() * cols.length)], o: 0.18 + rnd() * 0.22,
    }))
    const n = 1800, pos = new Float32Array(n * 3), col = new Float32Array(n * 3)
    const cc = [new THREE.Color('#ff7eb6'), new THREE.Color('#9b7bff'), new THREE.Color('#7ac7ff'), new THREE.Color('#ffd0a0')]
    for (let i = 0; i < n; i++) {
      const r = Math.pow(rnd(), 0.6) * 11
      const a = rnd() * 7, b = Math.acos(rnd() * 2 - 1)
      pos[i * 3] = Math.cos(a) * Math.sin(b) * r * 1.2; pos[i * 3 + 1] = Math.cos(b) * r * 0.7; pos[i * 3 + 2] = Math.sin(a) * Math.sin(b) * r
      const c = cc[Math.floor(rnd() * cc.length)]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return { blobs, dust: geo }
  }, [])
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.03 })
  return (
    <Wrap o={o} pos={[-12, 0, -26]} hit={12} labelY={12}>
      <group ref={g}>
        {blobs.map((b, i) => (
          <sprite key={i} position={b.p} scale={[b.s, b.s, 1]}><spriteMaterial map={glow} color={b.c} transparent opacity={b.o} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        ))}
        <points geometry={dust}><pointsMaterial map={glow} vertexColors size={2.4} sizeAttenuation={false} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
        {[[0, 0, 0], [0.9, 0.3, 0.4], [-0.7, 0.5, -0.5], [0.4, -0.6, 0.8]].map((p, i) => (
          <sprite key={'t' + i} position={p as [number, number, number]} scale={[1.8, 1.8, 1]}><spriteMaterial map={glow} color="#e6f0ff" depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        ))}
      </group>
    </Wrap>
  )
}

function Pulsar({ o }: { o: CelestialObject }) {
  const glow = useMemo(() => glowTexture(), [])
  const beam = useMemo(() => beamMaterial('#8fd8ff'), [])
  const spin = useRef<THREE.Group>(null)
  const pulse = useRef<THREE.Sprite>(null)
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 3.2
    const k = 0.5 + 0.5 * Math.abs(Math.sin((spin.current?.rotation.y ?? 0) * 2))
    pulse.current?.scale.setScalar(4 + k * 3)
  })
  return (
    <Wrap o={o} pos={[22, 0, 8]} hit={6} labelY={8}>
      <group rotation={[0, 0, 0.5]}>
        <group ref={spin}>
          <group rotation={[0, 0, 0]}>
            <mesh position={[0, 6.2, 0]} material={beam}><coneGeometry args={[2.2, 12, 32, 1, true]} /></mesh>
            <mesh position={[0, -6.2, 0]} rotation={[Math.PI, 0, 0]} material={beam}><coneGeometry args={[2.2, 12, 32, 1, true]} /></mesh>
          </group>
        </group>
        <mesh><sphereGeometry args={[0.55, 32, 32]} /><meshBasicMaterial color="#e8f6ff" toneMapped={false} /></mesh>
      </group>
      <sprite ref={pulse} scale={[5, 5, 1]}><spriteMaterial map={glow} color="#7dd3fc" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </Wrap>
  )
}

function Andromeda({ o }: { o: CelestialObject }) {
  const glow = useMemo(() => glowTexture(), [])
  const g = useRef<THREE.Group>(null)
  const geo = useMemo(() => {
    const rnd = mulberry32(12), n = 11000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3)
    const inner = new THREE.Color('#ffe3b8'), outer = new THREE.Color('#7f9bff')
    for (let i = 0; i < n; i++) {
      const t = Math.pow(rnd(), 0.65), arm = i % 2
      const ang = t * 9 + arm * Math.PI + (rnd() - 0.5) * 0.6 * (1 - t * 0.4)
      const r = t * 17
      pos[i * 3] = Math.cos(ang) * r + (rnd() - 0.5) * 0.7; pos[i * 3 + 1] = (rnd() - 0.5) * 0.5 * (1.1 - t); pos[i * 3 + 2] = Math.sin(ang) * r + (rnd() - 0.5) * 0.7
      const c = inner.clone().lerp(outer, Math.min(1, t * 1.1)); const b = 0.45 + rnd() * 0.55
      col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return geo
  }, [])
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.04 })
  return (
    <Wrap o={o} pos={[56, 0, -20]} hit={18} labelY={14}>
      <group rotation={[0.95, 0, 0.35]}>
        <group ref={g}>
          <points geometry={geo}><pointsMaterial map={glow} vertexColors size={2.2} sizeAttenuation={false} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
          <sprite scale={[11, 11, 1]}><spriteMaterial map={glow} color="#ffe2b0" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
          <sprite scale={[30, 30, 1]}><spriteMaterial map={glow} color="#8aa4ff" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        </group>
      </group>
    </Wrap>
  )
}

export default function DeepSpace() {
  const [bh, orion, pulsar, andro] = DEEP
  return (
    <>
      <ambientLight intensity={0.4} />
      <BlackHole o={bh} />
      <Orion o={orion} />
      <Pulsar o={pulsar} />
      <Andromeda o={andro} />
    </>
  )
}

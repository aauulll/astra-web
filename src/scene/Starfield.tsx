import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { glowTexture } from '../lib/textures'
import { mulberry32 } from '../lib/noise'

function layerGeometry(n: number, radius: number, seed: number) {
  const rnd = mulberry32(seed)
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3)
  const palette = [[0.7, 0.8, 1], [1, 1, 1], [1, 0.9, 0.75], [0.85, 0.75, 1], [0.6, 0.9, 1]]
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u)
    const r = radius * (0.85 + rnd() * 0.3)
    pos[i * 3] = Math.cos(a) * s * r; pos[i * 3 + 1] = u * r; pos[i * 3 + 2] = Math.sin(a) * s * r
    const c = palette[Math.floor(rnd() * palette.length)], b = 0.35 + rnd() * 0.65
    col[i * 3] = c[0] * b; col[i * 3 + 1] = c[1] * b; col[i * 3 + 2] = c[2] * b
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return g
}

/** Starfield berlapis dengan parallax + nebula halus. Mengikuti kamera. */
export default function Starfield() {
  const { camera } = useThree()
  const near = useRef<THREE.Group>(null)
  const mid = useRef<THREE.Group>(null)
  const far = useRef<THREE.Group>(null)
  const tex = useMemo(() => glowTexture(), [])
  const layers = useMemo(() => [
    { g: layerGeometry(1400, 400, 1), size: 2.4, o: 0.9 },
    { g: layerGeometry(2200, 2600, 2), size: 1.9, o: 0.85 },
    { g: layerGeometry(3200, 14000, 3), size: 1.5, o: 0.8 },
  ], [])
  const nebulae = useMemo(() => {
    const rnd = mulberry32(77)
    const cols = ['#3B82F6', '#8B5CF6', '#06B6D4', '#6d28d9', '#1d4ed8']
    return Array.from({ length: 9 }, (_, i) => {
      const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u)
      const r = 12000
      return { p: [Math.cos(a) * s * r, u * r * 0.6, Math.sin(a) * s * r] as [number, number, number], c: cols[i % cols.length], sc: 7000 + rnd() * 6000, o: 0.07 + rnd() * 0.08 }
    })
  }, [])

  useFrame((_, dt) => {
    const p = camera.position
    near.current?.position.copy(p).multiplyScalar(0.8)
    mid.current?.position.copy(p).multiplyScalar(0.96)
    far.current?.position.copy(p)
    if (far.current) far.current.rotation.y += dt * 0.0035
  })

  return (
    <>
      <group ref={near}><points geometry={layers[0].g}><pointsMaterial map={tex} vertexColors size={layers[0].size} sizeAttenuation={false} transparent opacity={layers[0].o} depthWrite={false} blending={THREE.AdditiveBlending} /></points></group>
      <group ref={mid}><points geometry={layers[1].g}><pointsMaterial map={tex} vertexColors size={layers[1].size} sizeAttenuation={false} transparent opacity={layers[1].o} depthWrite={false} blending={THREE.AdditiveBlending} /></points></group>
      <group ref={far}>
        <points geometry={layers[2].g}><pointsMaterial map={tex} vertexColors size={layers[2].size} sizeAttenuation={false} transparent opacity={layers[2].o} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
        {nebulae.map((n, i) => (
          <sprite key={i} position={n.p} scale={[n.sc, n.sc, 1]}>
            <spriteMaterial map={tex} color={n.c} transparent opacity={n.o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </sprite>
        ))}
      </group>
    </>
  )
}

import * as THREE from 'three'
import { makeNoise, mulberry32 } from './noise'

type RGB = [number, number, number]
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const ramp = (stops: [number, RGB][], t: number): RGB => {
  t = clamp01(t)
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1], [t1, c1] = stops[i]
      return mix(c0, c1, (t - t0) / (t1 - t0 || 1))
    }
  }
  return stops[stops.length - 1][1]
}

const W = 512, H = 256
const cache = new Map<string, HTMLCanvasElement>()

/** Menghasilkan tekstur equirectangular prosedural. Cache per jenis. */
export function planetCanvas(kind: string): HTMLCanvasElement {
  const hit = cache.get(kind)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(W, H)
  const { fbm, noise } = makeNoise(kind.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7))
  const rnd = mulberry32(99)
  const craters = Array.from({ length: 70 }, () => ({ x: rnd() * W, y: rnd() * H, r: 3 + rnd() * 14 }))

  for (let y = 0; y < H; y++) {
    const lat = (y / H) * 2 - 1 // -1..1
    for (let x = 0; x < W; x++) {
      const u = x / W
      // koordinat silinder yang mulus di sambungan horizontal
      const ang = u * Math.PI * 2
      const cx = Math.cos(ang) * 1.2, cz = Math.sin(ang) * 1.2
      const n3 = (s: number) => fbm((cx + 10) * s + lat * 0.0, (cz + lat * 1.7 + 10) * s, 5)
      let c: RGB
      switch (kind) {
        case 'earth': {
          const h = n3(2.4)
          const sea = 0.5
          const polar = Math.abs(lat) > 0.86 + (fbm(cx * 6, cz * 6, 3) - 0.5) * 0.2
          if (polar) c = [235, 244, 250]
          else if (h < sea) c = mix([8, 34, 92], [22, 90, 170], clamp01((h - 0.25) / (sea - 0.25)))
          else {
            const t = (h - sea) / 0.25
            const dry = clamp01(Math.abs(lat) * 1.2 + (fbm(cx * 4, cz * 4, 3) - 0.5) * 0.6)
            c = ramp([[0, [60, 120, 55]], [0.5, [90, 135, 60]], [0.8, [150, 125, 85]], [1, [210, 205, 190]]], t * 0.7 + dry * 0.35)
          }
          const cl = clamp01((fbm(cx * 3 + 4, cz * 3 + lat * 2, 5) - 0.52) * 4.5)
          c = mix(c, [255, 255, 255], cl * 0.85)
          break
        }
        case 'mars': {
          const h = n3(3)
          c = ramp([[0, [92, 40, 28]], [0.5, [170, 82, 52]], [0.8, [205, 120, 78]], [1, [225, 160, 120]]], h * 1.15)
          const d = fbm(cx * 8, cz * 8, 3)
          c = mix(c, [60, 28, 20], clamp01((d - 0.55) * 2) * 0.5)
          if (Math.abs(lat) > 0.9) c = mix(c, [245, 245, 250], clamp01((Math.abs(lat) - 0.9) * 14))
          break
        }
        case 'venus': {
          const h = fbm(cx * 1.4 + lat * 0.4, cz * 1.4 + lat * 3, 5)
          c = ramp([[0, [190, 140, 70]], [0.5, [226, 190, 120]], [1, [247, 230, 180]]], h * 1.3)
          break
        }
        case 'rock-grey': {
          const h = n3(4)
          const g = 95 + h * 110
          c = [g, g * 0.97, g * 0.92]
          for (const k of craters) {
            const dx = Math.min(Math.abs(x - k.x), W - Math.abs(x - k.x)), dy = y - k.y
            const d = Math.sqrt(dx * dx + dy * dy) / k.r
            if (d < 1) c = mix(c, [60, 58, 56], (1 - d) * 0.5)
            else if (d < 1.25) c = mix(c, [215, 210, 200], (1.25 - d) * 0.9)
          }
          break
        }
        case 'jupiter': {
          const warp = (fbm(cx * 2, cz * 2 + lat * 3, 4) - 0.5) * 0.18
          const band = Math.sin((lat + warp) * 26) * 0.5 + 0.5 + (fbm(cx * 5, lat * 18, 4) - 0.5) * 0.5
          c = ramp([[0, [128, 80, 52]], [0.35, [196, 150, 108]], [0.65, [234, 214, 186]], [1, [177, 112, 76]]], band)
          // Bintik Merah Raksasa
          const gx = (u - 0.35) * 14, gy = (lat + 0.33) * 6
          const g = Math.sqrt(gx * gx + gy * gy * 2.2)
          if (g < 1) c = mix(c, [185, 70, 45], (1 - g) * 0.85)
          break
        }
        case 'saturn': {
          const warp = (fbm(cx * 2, cz * 2 + lat * 2, 3) - 0.5) * 0.08
          const band = Math.sin((lat + warp) * 20) * 0.5 + 0.5 + (fbm(cx * 3, lat * 12, 3) - 0.5) * 0.3
          c = ramp([[0, [168, 140, 95]], [0.5, [225, 205, 150]], [1, [242, 230, 190]]], band)
          break
        }
        case 'uranus': {
          const band = Math.sin(lat * 8) * 0.15 + (fbm(cx, lat * 6, 3) - 0.5) * 0.12
          c = mix([128, 205, 214], [172, 232, 236], clamp01(0.5 + band))
          break
        }
        case 'neptune': {
          const band = Math.sin(lat * 10) * 0.2 + (fbm(cx * 2, cz * 2 + lat * 4, 4) - 0.5) * 0.4
          c = mix([36, 64, 190], [74, 120, 245], clamp01(0.5 + band))
          const gx = (u - 0.6) * 18, gy = (lat - 0.2) * 7
          const g = Math.sqrt(gx * gx + gy * gy * 2)
          if (g < 1) c = mix(c, [18, 30, 110], (1 - g) * 0.7)
          const cl = clamp01((fbm(cx * 5 + 3, cz * 5, 4) - 0.62) * 5)
          c = mix(c, [225, 235, 255], cl * 0.5)
          break
        }
        case 'sun': {
          const h = fbm(cx * 4, cz * 4 + lat * 4, 5)
          const g = fbm(cx * 14 + 5, cz * 14 + lat * 14, 3)
          c = ramp([[0, [214, 70, 10]], [0.45, [255, 150, 30]], [0.8, [255, 205, 90]], [1, [255, 245, 190]]], h * 1.2 + g * 0.35 - 0.1)
          break
        }
        default: c = [128, 128, 128]
      }
      // pencahayaan rata di kutub agar tidak ada "pinch" yang mencolok
      const i = (y * W + x) * 4
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255
    }
  }
  void noise
  ctx.putImageData(img, 0, 0)
  cache.set(kind, canvas)
  return canvas
}

const texCache = new Map<string, THREE.CanvasTexture>()
export function planetTexture(kind: string): THREE.CanvasTexture {
  let t = texCache.get(kind)
  if (!t) {
    t = new THREE.CanvasTexture(planetCanvas(kind))
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.anisotropy = 4
    texCache.set(kind, t)
  }
  return t
}

let glow: THREE.CanvasTexture | null = null
/** Tekstur glow radial lembut (untuk sprite). */
export function glowTexture(): THREE.CanvasTexture {
  if (glow) return glow
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.18, 'rgba(255,255,255,0.55)')
  grad.addColorStop(0.5, 'rgba(255,255,255,0.12)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
  glow = new THREE.CanvasTexture(c)
  glow.colorSpace = THREE.SRGBColorSpace
  return glow
}

let ring: THREE.CanvasTexture | null = null
/** Tekstur cincin: 1D radial dengan celah (Cassini). */
export function ringTexture(): THREE.CanvasTexture {
  if (ring) return ring
  const c = document.createElement('canvas'); c.width = 512; c.height = 4
  const g = c.getContext('2d')!
  const { fbm } = makeNoise(5)
  const img = g.createImageData(512, 4)
  for (let x = 0; x < 512; x++) {
    const t = x / 511
    let a = 0.25 + fbm(t * 40, 0.3, 4) * 0.9
    if (t < 0.12) a *= t / 0.12 * 0.35
    if (t > 0.40 && t < 0.46) a *= 0.12 // celah Cassini
    if (t > 0.92) a *= (1 - t) / 0.08
    a = clamp01(a)
    const tone = 0.7 + fbm(t * 25 + 3, 1.1, 3) * 0.5
    for (let y = 0; y < 4; y++) {
      const i = (y * 512 + x) * 4
      img.data[i] = 220 * tone; img.data[i + 1] = 200 * tone; img.data[i + 2] = 165 * tone; img.data[i + 3] = a * 255
    }
  }
  g.putImageData(img, 0, 0)
  ring = new THREE.CanvasTexture(c)
  ring.colorSpace = THREE.SRGBColorSpace
  return ring
}

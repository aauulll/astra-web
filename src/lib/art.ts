import { mulberry32 } from './noise'
import type { ArtKind } from '../data/daily'
import { planetCanvas } from './textures'

const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${h},${s}%,${l}%,${a})`

function stars(ctx: CanvasRenderingContext2D, w: number, h: number, rnd: () => number, n: number) {
  for (let i = 0; i < n; i++) {
    const r = rnd() * 1.3 + 0.2
    ctx.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.75})`
    ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, r, 0, 7); ctx.fill()
  }
}

/** Gambar "foto astronomi" prosedural di canvas 2D (tanpa aset eksternal). */
export function drawArt(canvas: HTMLCanvasElement, kind: ArtKind | 'sun', hue: number, seed: number, ring = false) {
  const ctx = canvas.getContext('2d')!
  const w = canvas.width, h = canvas.height
  const rnd = mulberry32(seed * 7919 + 13)
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#03050C'); bg.addColorStop(1, '#0A0F24')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  stars(ctx, w, h, rnd, Math.floor((w * h) / 1800))
  ctx.globalCompositeOperation = 'lighter'

  if (kind === 'nebula' || kind === 'aurora') {
    for (let layer = 0; layer < 3; layer++) {
      let x = w * (0.25 + rnd() * 0.5), y = h * (0.3 + rnd() * 0.4)
      const hh = hue + layer * 38 - 30
      for (let i = 0; i < 150; i++) {
        x += (rnd() - 0.5) * w * 0.16; y += (rnd() - 0.5) * h * 0.16
        x = Math.max(0, Math.min(w, x)); y = Math.max(0, Math.min(h, y))
        const r = (0.025 + rnd() * 0.075) * w
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, hsl(hh, 85, 55, 0.07)); g.addColorStop(1, hsl(hh, 90, 40, 0))
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
    }
    if (kind === 'aurora') {
      for (let k = 0; k < 5; k++) {
        ctx.strokeStyle = hsl(hue + k * 25, 95, 60, 0.18); ctx.lineWidth = 6 + k * 4
        ctx.beginPath()
        for (let x = 0; x <= w; x += 8) {
          const y = h * 0.55 + Math.sin(x * 0.018 + k) * 26 + Math.sin(x * 0.05 + seed) * 8 - k * 12
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }
  } else if (kind === 'galaxy') {
    const cx = w / 2, cy = h / 2
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.5); ctx.scale(1, 0.5)
    for (let i = 0; i < 5200; i++) {
      const arm = i % 2
      const t = Math.pow(rnd(), 0.7) * 5.2
      const a = t * 1.5 + arm * Math.PI + (rnd() - 0.5) * 0.55
      const r = t * w * 0.085
      const x = Math.cos(a) * r + (rnd() - 0.5) * 9, y = Math.sin(a) * r + (rnd() - 0.5) * 9
      ctx.fillStyle = hsl(hue + (rnd() - 0.5) * 40 + (1 - t / 5.2) * 30, 80, 55 + (1 - t / 5.2) * 30, 0.25 + rnd() * 0.35)
      ctx.fillRect(x, y, 1.6, 1.6)
    }
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.14)
    core.addColorStop(0, 'rgba(255,240,210,0.95)'); core.addColorStop(1, 'rgba(255,200,120,0)')
    ctx.fillStyle = core; ctx.fillRect(-w, -w, w * 2, w * 2)
    ctx.restore()
  } else if (kind === 'cluster') {
    for (let i = 0; i < 220; i++) {
      const x = w * (0.5 + (rnd() + rnd() + rnd() - 1.5) * 0.35), y = h * (0.5 + (rnd() + rnd() + rnd() - 1.5) * 0.35)
      const r = 2 + rnd() * 9
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, hsl(hue + rnd() * 30, 90, 85, 0.95)); g.addColorStop(0.3, hsl(hue, 90, 65, 0.4)); g.addColorStop(1, hsl(hue, 90, 50, 0))
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    for (let i = 0; i < 6; i++) {
      const x = rnd() * w, y = rnd() * h, r = w * 0.2
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, hsl(hue, 80, 50, 0.1)); g.addColorStop(1, hsl(hue, 80, 50, 0))
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
  } else if (kind === 'blackhole') {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.16
    // cakram akresi miring
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.18)
    for (let i = 0; i < 40; i++) {
      const rr = R * (1.25 + i * 0.07)
      ctx.strokeStyle = hsl(hue + i * 0.8, 100, 60 - i * 0.8, 0.12)
      ctx.lineWidth = 2.5
      ctx.beginPath(); ctx.ellipse(0, 0, rr * 1.9, rr * 0.45, 0, 0, Math.PI * 2); ctx.stroke()
    }
    ctx.restore()
    // cincin foton / lensa gravitasi
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = hsl(hue + 8, 100, 70, 0.2)
      ctx.lineWidth = 3 + i
      ctx.beginPath(); ctx.arc(cx, cy, R * (1.05 + i * 0.03), 0, Math.PI * 2); ctx.stroke()
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill()
    // bagian cakram yang melengkung di atas bayangan
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = hsl(hue, 100, 62, 0.35); ctx.lineWidth = 4
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke()
  } else if (kind === 'planet' || kind === 'sun') {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.3
    ctx.globalCompositeOperation = 'source-over'
    const texKinds = ['saturn', 'mars', 'uranus', 'jupiter', 'venus', 'neptune']
    const tex = planetCanvas(kind === 'sun' ? 'sun' : texKinds[Math.floor(hue / 60) % texKinds.length])
    if (ring) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.35)
      ctx.strokeStyle = 'rgba(225,205,160,0.35)'
      for (let i = 0; i < 26; i++) { ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, R * (1.35 + i * 0.045), R * (0.35 + i * 0.012), 0, Math.PI, Math.PI * 2); ctx.stroke() }
      ctx.restore()
    }
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip()
    ctx.drawImage(tex, 40 + seed * 11 % 300, 20, tex.width * 0.45, tex.height * 0.85, cx - R, cy - R, R * 2, R * 2)
    const sh = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05)
    sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.6, 'rgba(0,0,10,0.35)'); sh.addColorStop(1, 'rgba(0,0,10,0.92)')
    ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
    ctx.restore()
    if (ring) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.35)
      ctx.strokeStyle = 'rgba(225,205,160,0.45)'
      for (let i = 0; i < 26; i++) { ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, R * (1.35 + i * 0.045), R * (0.35 + i * 0.012), 0, 0, Math.PI); ctx.stroke() }
      ctx.restore()
    }
    ctx.globalCompositeOperation = 'lighter'
    const rim = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.25)
    rim.addColorStop(0, hsl(hue, 90, 60, 0.35)); rim.addColorStop(1, hsl(hue, 90, 60, 0))
    ctx.fillStyle = rim; ctx.fillRect(0, 0, w, h)
  }
  ctx.globalCompositeOperation = 'source-over'
}

/** Pratinjau objek di drawer (lihat ObjectPreview). Mengembalikan fungsi gambar per frame. */
export function drawPreview(ctx: CanvasRenderingContext2D, size: number, kind: string, color: string, t: number, hasRing: boolean) {
  const cx = size / 2, cy = size / 2
  ctx.clearRect(0, 0, size, size)
  const rnd = mulberry32(3)
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.6})`
    ctx.fillRect(rnd() * size, rnd() * size, 1.2, 1.2)
  }
  const spherical = ['sun', 'earth', 'mars', 'venus', 'rock-grey', 'jupiter', 'saturn', 'uranus', 'neptune'].includes(kind)
  if (spherical) {
    const R = size * (hasRing ? 0.22 : 0.3)
    const tex = planetCanvas(kind)
    const draw = (back: boolean) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.4)
      ctx.strokeStyle = 'rgba(230,211,160,0.5)'
      for (let i = 0; i < 22; i++) {
        ctx.lineWidth = 2.2
        ctx.beginPath(); ctx.ellipse(0, 0, R * (1.4 + i * 0.05), R * (0.4 + i * 0.014), 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); ctx.stroke()
      }
      ctx.restore()
    }
    if (hasRing) draw(true)
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip()
    const off = (t * 18) % tex.width
    const sw = tex.width * 0.5
    ctx.drawImage(tex, off, 0, Math.min(sw, tex.width - off), tex.height, cx - R, cy - R, R * 2 * Math.min(sw, tex.width - off) / sw, R * 2)
    if (off + sw > tex.width) {
      const rest = off + sw - tex.width
      ctx.drawImage(tex, 0, 0, rest, tex.height, cx - R + R * 2 * (sw - rest) / sw, cy - R, R * 2 * rest / sw, R * 2)
    }
    const sh = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05)
    sh.addColorStop(0, kind === 'sun' ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0)'); sh.addColorStop(0.65, kind === 'sun' ? 'rgba(80,20,0,0.15)' : 'rgba(0,0,10,0.4)'); sh.addColorStop(1, kind === 'sun' ? 'rgba(80,20,0,0.5)' : 'rgba(0,0,10,0.95)')
    ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
    ctx.restore()
    if (hasRing) draw(false)
    ctx.globalCompositeOperation = 'lighter'
    const rim = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * (kind === 'sun' ? 2.0 : 1.3))
    rim.addColorStop(0, color + (kind === 'sun' ? '88' : '55')); rim.addColorStop(1, color + '00')
    ctx.fillStyle = rim; ctx.fillRect(0, 0, size, size)
    ctx.globalCompositeOperation = 'source-over'
    return
  }
  // objek deep-space: gambar prosedural statis dengan sedikit rotasi
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(kind === 'galaxy' ? t * 0.08 : 0); ctx.translate(-cx, -cy)
  const off = (drawPreview as any)._cache?.[kind] as HTMLCanvasElement | undefined
  let cv = off
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = cv.height = size
    const map: Record<string, [ArtKind, number]> = { blackhole: ['blackhole', 28], nebula: ['nebula', 335], pulsar: ['cluster', 195], galaxy: ['galaxy', 230] }
    const [k, hue] = map[kind] ?? ['nebula', 200]
    drawArt(cv, k, hue, 4)
    if (kind === 'pulsar') {
      const g = cv.getContext('2d')!
      g.globalCompositeOperation = 'lighter'
      const gr = g.createLinearGradient(0, 0, 0, size)
      gr.addColorStop(0, 'rgba(125,211,252,0)'); gr.addColorStop(0.5, 'rgba(180,230,255,0.9)'); gr.addColorStop(1, 'rgba(125,211,252,0)')
      g.save(); g.translate(size / 2, size / 2); g.rotate(0.35)
      g.fillStyle = gr; g.fillRect(-4, -size / 2, 8, size)
      g.restore()
      g.fillStyle = '#fff'; g.beginPath(); g.arc(size / 2, size / 2, 6, 0, 7); g.fill()
    }
    ;(drawPreview as any)._cache = { ...((drawPreview as any)._cache ?? {}), [kind]: cv }
  }
  ctx.drawImage(cv, 0, 0)
  ctx.restore()
}

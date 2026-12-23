import { useEffect, useRef } from 'react'
import { useLab } from './labStore'
import { useAstra } from '../store'
import { mulberry32 } from '../lib/noise'

interface Body { x: number; y: number; vx: number; vy: number; m: number; r: number; kind: 'star' | 'planet' | 'asteroid'; color: string; trail: number[] }

const G = 1, EPS = 5, H = 0.25
const PLANET_COLORS = ['#60a5fa', '#f59e0b', '#34d399', '#f472b6', '#a78bfa', '#fb7185', '#22d3ee']
const radiusFor = (m: number, kind: Body['kind']) => (m >= 100 || kind === 'star' ? 5 + Math.cbrt(m) * 0.9 : kind === 'planet' ? 3.5 + Math.cbrt(m) * 0.6 : 1.8 + Math.cbrt(m))
const starColor = (m: number) => (m > 3500 ? '#9ec5ff' : m > 1800 ? '#fff4d6' : m > 800 ? '#ffd27a' : '#ff9a5c')

function accel(bs: Body[], ax: Float64Array, ay: Float64Array) {
  const n = bs.length
  ax.fill(0, 0, n); ay.fill(0, 0, n)
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = bs[j].x - bs[i].x, dy = bs[j].y - bs[i].y
      const d2 = dx * dx + dy * dy + EPS * EPS
      const inv = G / (d2 * Math.sqrt(d2))
      ax[i] += dx * inv * bs[j].m; ay[i] += dy * inv * bs[j].m
      ax[j] -= dx * inv * bs[i].m; ay[j] -= dy * inv * bs[i].m
    }
  }
}

export default function LabCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let W = 0, Hh = 0, dpr = 1
    let bodies: Body[] = []
    let drag: null | { x0: number; y0: number; x: number; y: number } = null
    let hover = { x: 0, y: 0 }
    let raf = 0, last = performance.now(), lastNonce = -1, prevMass = useLab.getState().starMass, frame = 0
    const ax = new Float64Array(512), ay = new Float64Array(512)
    let bg: HTMLCanvasElement | null = null

    const makeBg = () => {
      bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = Hh * dpr
      const g = bg.getContext('2d')!
      const gr = g.createRadialGradient(bg.width * 0.3, bg.height * 0.2, 0, bg.width / 2, bg.height / 2, Math.max(bg.width, bg.height) * 0.8)
      gr.addColorStop(0, '#0A0F24'); gr.addColorStop(1, '#03050C')
      g.fillStyle = gr; g.fillRect(0, 0, bg.width, bg.height)
      const rnd = mulberry32(9)
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.7})`; g.fillRect(rnd() * bg.width, rnd() * bg.height, 1 + rnd() * dpr, 1 + rnd() * dpr) }
      // grid halus ala "papan fisika"
      g.strokeStyle = 'rgba(120,150,220,0.05)'; g.lineWidth = 1
      const step = 80 * dpr
      for (let x = 0; x < bg.width; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, bg.height); g.stroke() }
      for (let y = 0; y < bg.height; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(bg.width, y); g.stroke() }
    }
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth; Hh = window.innerHeight
      canvas.width = W * dpr; canvas.height = Hh * dpr
      canvas.style.width = W + 'px'; canvas.style.height = Hh + 'px'
      makeBg()
    }
    resize()
    window.addEventListener('resize', resize)

    const addStar = (x: number, y: number, m: number, vx = 0, vy = 0) => bodies.push({ x, y, vx, vy, m, r: radiusFor(m, 'star'), kind: 'star', color: starColor(m), trail: [] })
    const addPlanet = (x: number, y: number, vx: number, vy: number, kind: 'planet' | 'asteroid') => {
      const m = kind === 'planet' ? 1 + Math.random() * 1.5 : 0.05
      bodies.push({ x, y, vx, vy, m, r: radiusFor(m, kind), kind, color: kind === 'planet' ? PLANET_COLORS[Math.floor(Math.random() * PLANET_COLORS.length)] : '#b8aea0', trail: [] })
    }
    const orbiter = (cx: number, cy: number, M: number, r: number, ang: number, kind: 'planet' | 'asteroid', f = 1) => {
      const v = Math.sqrt((G * M) / r) * f
      addPlanet(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, -Math.sin(ang) * v, Math.cos(ang) * v, kind)
    }

    const preset = (type: 'clear' | 'binary' | 'solar') => {
      bodies = []
      const cx = W / 2, cy = Hh / 2, M = useLab.getState().starMass
      const sc = Math.min(1, Math.min(W, Hh) / 760)
      if (type === 'solar') {
        addStar(cx, cy, M)
        ;[[70, 0.4, 1], [110, 2.1, 1], [160, 4.0, 1], [225, 5.2, 0.78], [300, 1.0, 1]].forEach(([r, a, f]) => orbiter(cx, cy, M, r * sc, a, 'planet', f))
        for (let i = 0; i < 18; i++) orbiter(cx, cy, M, (185 + Math.random() * 14) * sc, Math.random() * 7, 'asteroid')
      } else if (type === 'binary') {
        const m = M * 0.7, d = 170 * sc, v = Math.sqrt((G * m) / (2 * d))
        addStar(cx - d / 2, cy, m, 0, v); addStar(cx + d / 2, cy, m, 0, -v)
        orbiter(cx, cy, 2 * m, 330 * sc, 0.6, 'planet'); orbiter(cx, cy, 2 * m, 400 * sc, 3.6, 'planet')
      }
    }

    const step = (h: number) => {
      const n = bodies.length
      if (n === 0) return
      accel(bodies, ax, ay)
      for (let i = 0; i < n; i++) { bodies[i].vx += ax[i] * h * 0.5; bodies[i].vy += ay[i] * h * 0.5; bodies[i].x += bodies[i].vx * h; bodies[i].y += bodies[i].vy * h }
      accel(bodies, ax, ay)
      for (let i = 0; i < n; i++) { bodies[i].vx += ax[i] * h * 0.5; bodies[i].vy += ay[i] * h * 0.5 }
      // tabrakan: gabungkan (momentum kekal)
      for (let i = 0; i < bodies.length; i++) {
        for (let j = bodies.length - 1; j > i; j--) {
          const a = bodies[i], b = bodies[j]
          const dx = a.x - b.x, dy = a.y - b.y, rr = a.r + b.r
          if (dx * dx + dy * dy < rr * rr * 0.7) {
            const big = a.m >= b.m ? a : b, m = a.m + b.m
            const merged: Body = { x: (a.x * a.m + b.x * b.m) / m, y: (a.y * a.m + b.y * b.m) / m, vx: (a.vx * a.m + b.vx * b.m) / m, vy: (a.vy * a.m + b.vy * b.m) / m, m, r: 0, kind: big.kind, color: big.color, trail: big.trail }
            if (merged.m >= 100) merged.kind = 'star'
            merged.r = radiusFor(m, merged.kind)
            if (merged.kind === 'star') merged.color = starColor(m)
            bodies[i] = merged; bodies.splice(j, 1)
          }
        }
      }
      bodies = bodies.filter((b) => Math.abs(b.x - W / 2) < 5000 && Math.abs(b.y - Hh / 2) < 5000)
    }

    const predict = (x: number, y: number, vx: number, vy: number) => {
      const sim = bodies.map((b) => ({ ...b, trail: [] as number[] }))
      const t = { x, y, vx, vy }
      const out: number[] = []
      const ex = new Float64Array(sim.length), ey = new Float64Array(sim.length)
      for (let s = 0; s < 840; s++) {
        accel(sim, ex, ey)
        let tax = 0, tay = 0
        for (let i = 0; i < sim.length; i++) {
          const dx = sim[i].x - t.x, dy = sim[i].y - t.y, d2 = dx * dx + dy * dy + EPS * EPS, inv = G * sim[i].m / (d2 * Math.sqrt(d2))
          tax += dx * inv; tay += dy * inv
        }
        for (let i = 0; i < sim.length; i++) { sim[i].vx += ex[i] * H; sim[i].vy += ey[i] * H; sim[i].x += sim[i].vx * H; sim[i].y += sim[i].vy * H }
        t.vx += tax * H; t.vy += tay * H; t.x += t.vx * H; t.y += t.vy * H
        if (s % 8 === 0) out.push(t.x, t.y)
      }
      return out
    }

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      if (bg) ctx.drawImage(bg, 0, 0)
      ctx.scale(dpr, dpr)
      // jejak
      for (const b of bodies) {
        const t = b.trail
        if (t.length < 4) continue
        for (let i = 2; i < t.length; i += 2) {
          ctx.strokeStyle = b.color; ctx.globalAlpha = (i / t.length) * (b.kind === 'star' ? 0.35 : 0.6); ctx.lineWidth = b.kind === 'star' ? 2 : 1.4
          ctx.beginPath(); ctx.moveTo(t[i - 2], t[i - 1]); ctx.lineTo(t[i], t[i + 1]); ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      for (const b of bodies) {
        if (b.kind === 'star') {
          const g = ctx.createRadialGradient(b.x, b.y, b.r * 0.3, b.x, b.y, b.r * 4.2)
          g.addColorStop(0, b.color + 'cc'); g.addColorStop(0.35, b.color + '44'); g.addColorStop(1, b.color + '00')
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 4.2, 0, 7); ctx.fill()
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.85, 0, 7); ctx.fill()
          ctx.fillStyle = b.color; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.6, 0, 7); ctx.fill()
        } else {
          const g = ctx.createRadialGradient(b.x - b.r * 0.4, b.y - b.r * 0.4, 0, b.x, b.y, b.r * 1.1)
          g.addColorStop(0, '#fff'); g.addColorStop(0.35, b.color); g.addColorStop(1, '#0a0f24')
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill()
        }
      }
      const st = useLab.getState()
      if (drag) {
        const dx = drag.x - drag.x0, dy = drag.y - drag.y0
        const k = 0.03
        ctx.strokeStyle = '#06B6D4'; ctx.fillStyle = '#06B6D4'; ctx.lineWidth = 2; ctx.globalAlpha = 0.95
        ctx.beginPath(); ctx.moveTo(drag.x0, drag.y0); ctx.lineTo(drag.x, drag.y); ctx.stroke()
        const ang = Math.atan2(dy, dx)
        ctx.beginPath(); ctx.moveTo(drag.x, drag.y); ctx.lineTo(drag.x - 11 * Math.cos(ang - 0.4), drag.y - 11 * Math.sin(ang - 0.4)); ctx.lineTo(drag.x - 11 * Math.cos(ang + 0.4), drag.y - 11 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill()
        ctx.beginPath(); ctx.arc(drag.x0, drag.y0, 5, 0, 7); ctx.fill()
        ctx.globalAlpha = 0.55; ctx.fillStyle = '#9fe8ff'
        const pts = predict(drag.x0, drag.y0, dx * k, dy * k)
        for (let i = 0; i < pts.length; i += 2) { ctx.beginPath(); ctx.arc(pts[i], pts[i + 1], 1.6, 0, 7); ctx.fill() }
        ctx.globalAlpha = 1
        ctx.font = '600 12px "Space Grotesk", sans-serif'; ctx.fillStyle = '#e2e8f0'
        ctx.fillText(`v = ${(Math.hypot(dx, dy) * k).toFixed(2)}`, drag.x + 12, drag.y - 10)
      } else if (st.tool === 'star' && hover.x) {
        ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ffd27a'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(hover.x, hover.y, radiusFor(st.starMass, 'star'), 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dtMs = Math.min(50, now - last); last = now
      const lab = useLab.getState()
      if (lab.cmd && lab.cmd.nonce !== lastNonce) { lastNonce = lab.cmd.nonce; preset(lab.cmd.type) }
      if (lab.starMass !== prevMass) {
        const ratio = lab.starMass / prevMass; prevMass = lab.starMass
        for (const b of bodies) if (b.kind === 'star') { b.m *= ratio; b.r = radiusFor(b.m, 'star'); b.color = starColor(b.m) }
      }
      const steps = Math.round((lab.simSpeed * dtMs) / 16.7 * 4)
      for (let i = 0; i < steps; i++) {
        step(H)
        if (i % 2 === 0) for (const b of bodies) { b.trail.push(b.x, b.y); if (b.trail.length > 360) b.trail.splice(0, 2) }
      }
      if (++frame % 20 === 0 && lab.count !== bodies.length) lab.setCount(bodies.length)
      draw()
    }
    raf = requestAnimationFrame(loop)

    const pos = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY })
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement) !== canvas) return
      const p = pos(e)
      const tool = useLab.getState().tool
      if (tool === 'star') { addStar(p.x, p.y, useLab.getState().starMass); return }
      canvas.setPointerCapture(e.pointerId)
      drag = { x0: p.x, y0: p.y, x: p.x, y: p.y }
    }
    const move = (e: PointerEvent) => { const p = pos(e); hover = p; if (drag) { drag.x = p.x; drag.y = p.y } }
    const up = (e: PointerEvent) => {
      if (!drag) return
      const dx = drag.x - drag.x0, dy = drag.y - drag.y0
      const tool = useLab.getState().tool
      if (tool !== 'star') {
        addPlanet(drag.x0, drag.y0, dx * 0.03, dy * 0.03, tool === 'asteroid' ? 'asteroid' : 'planet')
        useAstra.getState().addLabLaunch()
      }
      drag = null
      void e
    }
    canvas.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 touch-none cursor-crosshair" />
}

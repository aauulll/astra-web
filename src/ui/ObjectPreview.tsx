import { useEffect, useRef } from 'react'
import { drawPreview } from '../lib/art'

export default function ObjectPreview({ kind, color, ring = false, size = 220 }: { kind: string; color: string; ring?: boolean; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = size * dpr; c.height = size * dpr
    const ctx = c.getContext('2d')!
    ctx.scale(dpr, dpr)
    let raf = 0
    const t0 = performance.now()
    const loop = () => { drawPreview(ctx, size, kind, color, (performance.now() - t0) / 1000, ring); raf = requestAnimationFrame(loop) }
    loop()
    return () => cancelAnimationFrame(raf)
  }, [kind, color, ring, size])
  return <canvas ref={ref} style={{ width: size, height: size, WebkitMaskImage: 'radial-gradient(circle, #000 58%, transparent 72%)', maskImage: 'radial-gradient(circle, #000 58%, transparent 72%)' }} className="mx-auto" />
}

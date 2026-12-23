import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { useAstra } from '../store'
import { DAILY } from '../data/daily'
import { drawArt } from '../lib/art'

export default function DailyModal() {
  const open = useAstra((s) => s.dailyOpen)
  const close = useAstra((s) => s.openDaily)
  const today = useMemo(() => {
    const d = new Date(), start = new Date(d.getFullYear(), 0, 0)
    return Math.floor((d.getTime() - start.getTime()) / 86400000)
  }, [])
  const [i, setI] = useState(today % DAILY.length)
  const item = DAILY[i]
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => { if (open && ref.current) drawArt(ref.current, item.art.kind, item.art.hue, item.art.seed, item.art.ring) }, [open, item])
  const dateStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const step = (d: number) => setI((i + d + DAILY.length) % DAILY.length)

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center p-3 bg-black/60 backdrop-blur-sm" onClick={() => close(false)}>
          <motion.div initial={{ y: 30, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} onClick={(e) => e.stopPropagation()}
            role="dialog" aria-label="Cosmic Daily" className="glass bg-slate-950/80 rounded-3xl w-full max-w-[860px] max-h-[92vh] overflow-y-auto scroll-thin">
            <div className="grid md:grid-cols-[1.15fr_1fr]">
              <div className="relative">
                <canvas ref={ref} width={760} height={560} className="w-full h-56 md:h-full object-cover md:rounded-l-3xl max-md:rounded-t-3xl" />
                <div className="absolute left-4 bottom-3 tele text-[10.5px] text-white/70 bg-black/40 backdrop-blur px-2 py-1 rounded-full">Ilustrasi prosedural · bukan foto asli</div>
              </div>
              <div className="p-5 md:p-6 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div><div className="tele text-[10px] uppercase tracking-[.22em] text-cyan">Cosmic Daily</div><div className="text-[11.5px] text-slate-400 mt-0.5 capitalize">{dateStr}</div></div>
                  <button aria-label="Tutup" onClick={() => close(false)} className="hud-btn w-8 h-8 grid place-items-center"><X size={15} /></button>
                </div>
                <h2 className="font-display text-2xl text-white mt-3 leading-tight">{item.title}</h2>
                <div className="tele text-[11.5px] text-violet mt-1">{item.tag}</div>
                <p className="mt-4 text-[14px] text-white leading-relaxed flex gap-2"><Quote size={16} className="text-cyan shrink-0 mt-1" />{item.fact}</p>
                <p className="mt-3 text-[13px] text-slate-300 leading-relaxed">{item.body}</p>
                <ul className="mt-4 grid gap-1.5">
                  {item.quick.map((q) => <li key={q} className="tele text-[12px] text-slate-200 bg-white/[0.05] border border-white/10 rounded-lg px-3 py-1.5">{q}</li>)}
                </ul>
                <div className="mt-5 flex items-center justify-between">
                  <button onClick={() => step(-1)} className="hud-btn w-9 h-9 grid place-items-center" aria-label="Sebelumnya"><ChevronLeft size={16} /></button>
                  <span className="tele text-[11px] text-slate-500">{i + 1} / {DAILY.length}{i === today % DAILY.length ? ' · hari ini' : ''}</span>
                  <button onClick={() => step(1)} className="hud-btn w-9 h-9 grid place-items-center" aria-label="Berikutnya"><ChevronRight size={16} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

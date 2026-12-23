import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Sparkles, Trophy, CheckCircle2 } from 'lucide-react'
import { useAstra } from '../store'
import { OBJECT_MAP } from '../data/objects'
import ObjectPreview from './ObjectPreview'
import QuizCard from './Quiz'

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className="tele text-[13px] text-white leading-snug mt-0.5">{value}</div>
    </div>
  )
}

function Compare({ ratio, note }: { ratio: number | null; note?: string }) {
  if (ratio === null) return <p className="text-[13px] text-slate-300 leading-relaxed">{note}</p>
  const cap = 108
  const d = Math.min(cap, Math.max(4, 12 * ratio))
  const capped = 12 * ratio > cap
  return (
    <div>
      <div className="flex items-end gap-5 h-[112px]">
        <div className="text-center"><div className="rounded-full bg-gradient-to-br from-sky-300 to-blue-700 mx-auto" style={{ width: 12, height: 12 }} /><div className="text-[10px] text-slate-400 mt-1">Bumi</div></div>
        <div className="text-center"><div className="rounded-full bg-gradient-to-br from-cyan to-violet mx-auto" style={{ width: d, height: d }} /><div className="text-[10px] text-slate-400 mt-1">Objek ini</div></div>
      </div>
      <p className="tele text-sm text-white mt-1">{ratio.toLocaleString('id-ID')}× diameter Bumi{capped ? ' (gambar dipangkas)' : ''}</p>
    </div>
  )
}

export default function ObjectDrawer() {
  const id = useAstra((s) => s.selectedObject)
  const select = useAstra((s) => s.selectObject)
  const done = useAstra((s) => s.completedQuizzes)
  const completeQuiz = useAstra((s) => s.completeQuiz)
  const o = id ? OBJECT_MAP[id] : null
  const [quizOpen, setQuizOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<null | boolean>(null)
  const key = 'object:' + id
  const claimed = done.includes(key)

  const close = () => { select(null); setQuizOpen(false); setResult(null) }

  return (
    <AnimatePresence>
      {o && (
        <motion.aside
          key={o.id}
          initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="glass absolute z-30 rounded-2xl overflow-hidden flex flex-col
                     max-md:left-2 max-md:right-2 max-md:bottom-[88px] max-md:max-h-[62vh]
                     md:top-[76px] md:right-4 md:bottom-[100px] md:w-[392px]"
        >
          <div className="overflow-y-auto scroll-thin p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="tele text-[10px] uppercase tracking-[.2em] text-cyan">{o.group === 'deep' ? 'Deep Space' : o.group === 'star' ? 'Bintang' : 'Planet'}</div>
                <h2 className="font-display text-2xl font-semibold text-white leading-tight">{o.name}</h2>
                <p className="text-sm text-slate-400">{o.subtitle}</p>
              </div>
              <button aria-label="Tutup" onClick={close} className="hud-btn w-8 h-8 grid place-items-center shrink-0"><X size={15} /></button>
            </div>

            <div className="my-2 -mx-2"><ObjectPreview kind={o.kind} color={o.color} ring={o.id === 'saturn'} size={200} /></div>

            <p className="text-[13.5px] text-slate-300 leading-relaxed">{o.description}</p>

            <div className="grid grid-cols-2 gap-2 mt-4">
              <Stat label="Diameter" value={o.stats.diameter} />
              <Stat label="Suhu rata-rata" value={o.stats.temp} />
              <Stat label="Jarak" value={o.stats.distance} />
              <Stat label="Gravitasi" value={o.stats.gravity} />
            </div>

            <h3 className="font-display text-sm text-white mt-5 mb-2">{o.compLabel}</h3>
            {o.composition.length > 0 ? (
              <div className="space-y-1.5">
                {o.composition.map((c, i) => (
                  <div key={c.name} className="text-[12px]">
                    <div className="flex justify-between text-slate-300"><span>{c.name}</span><span className="tele">{c.pct}%</span></div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(2, c.pct)}%` }} transition={{ delay: 0.15 + i * 0.07 }} className="h-full rounded-full" style={{ background: ['#3B82F6', '#06B6D4', '#8B5CF6', '#64748b'][i % 4] }} /></div>
                  </div>
                ))}
              </div>
            ) : null}
            {o.compNote && <p className="text-[12.5px] text-slate-400 mt-2 leading-relaxed">{o.compNote}</p>}

            <div className="grid grid-cols-1 gap-1 mt-4">
              {o.extra.map((e) => (
                <div key={e.label} className="flex justify-between text-[12.5px] border-b border-white/5 py-1"><span className="text-slate-400">{e.label}</span><span className="tele text-slate-100">{e.value}</span></div>
              ))}
            </div>

            <h3 className="font-display text-sm text-white mt-5 mb-2">Perbandingan ukuran</h3>
            <Compare ratio={o.earthRatio} note={o.compareNote} />

            <h3 className="font-display text-sm text-white mt-5 mb-2 flex items-center gap-1.5"><Sparkles size={14} className="text-violet" /> Fakta menarik</h3>
            <ul className="space-y-2">
              {o.facts.map((f, i) => <li key={i} className="text-[13px] text-slate-300 leading-relaxed pl-3 border-l-2 border-violet/50">{f}</li>)}
            </ul>

            <button
              onClick={() => { setQuizOpen(true); setResult(null); setAttempt((a) => a + 1) }}
              className={`mt-6 w-full rounded-xl py-3 font-display font-medium text-sm flex items-center justify-center gap-2 transition active:scale-[.98] ${claimed ? 'bg-white/5 border border-white/10 text-slate-300' : 'bg-gradient-to-r from-electric to-violet text-white shadow-lg shadow-violet/20 hover:brightness-110'}`}
            >
              {claimed ? <><CheckCircle2 size={16} className="text-emerald-300" /> Quiz selesai · ulangi</> : <><Trophy size={16} /> Mini Quiz Objek Ini (+50 XP)</>}
            </button>
          </div>

          <AnimatePresence>
            {quizOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/90 backdrop-blur-md p-5 overflow-y-auto scroll-thin flex flex-col">
                <button aria-label="Tutup quiz" onClick={() => setQuizOpen(false)} className="hud-btn w-8 h-8 grid place-items-center self-end mb-2"><X size={15} /></button>
                <div className="my-auto">
                  <QuizCard key={attempt} quiz={o.quiz} onAnswer={(ok) => { setResult(ok); if (ok) completeQuiz(key, 50, 'Mini quiz ' + o.name) }} />
                  {result === false && <button onClick={() => setAttempt((a) => a + 1)} className="mt-4 text-sm text-cyan hover:underline">Coba lagi</button>}
                  {result === true && <button onClick={() => setQuizOpen(false)} className="mt-4 text-sm text-cyan hover:underline">Kembali ke detail</button>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

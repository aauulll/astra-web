import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronUp, HelpCircle, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useAstra } from '../store'
import { STAGES } from '../data/journey'
import { fmtDistance } from '../lib/format'
import QuizCard from './Quiz'

export default function JourneyPanel() {
  const stage = useAstra((s) => s.journeyStage)
  const setStage = useAstra((s) => s.setJourneyStage)
  const done = useAstra((s) => s.completedQuizzes)
  const completeQuiz = useAstra((s) => s.completeQuiz)
  const [qOpen, setQOpen] = useState(false)
  const cardOpen = useAstra((s) => s.journeyCardOpen)
  const setCardOpen = useAstra((s) => s.setJourneyCardOpen)
  const st = STAGES[stage]
  const d = fmtDistance(st.meters)
  const key = 'journey:' + stage
  const pct = ((st.exp - 6) / 20) * 100

  const go = (i: number) => { setQOpen(false); setStage(i) }

  return (
    <>
      {/* rail vertikal di kiri */}
      <div className="absolute z-20 left-2 md:left-4 top-1/2 -translate-y-1/2 glass rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5">
        <button aria-label="Tahap sebelumnya" disabled={stage === 0} onClick={() => go(stage - 1)} className="hud-btn w-7 h-7 grid place-items-center disabled:opacity-30"><ChevronUp size={14} /></button>
        <div className="relative flex flex-col items-center gap-3 py-1">
          <div className="absolute top-2 bottom-2 w-px bg-white/15" />
          <motion.div className="absolute top-2 w-px bg-gradient-to-b from-cyan to-violet" animate={{ height: `calc(${(stage / 6) * 100}% - ${stage === 6 ? 16 : 0}px)` }} />
          {STAGES.map((s) => (
            <button key={s.id} onClick={() => go(s.id)} aria-label={`${s.id + 1}. ${s.title}`} className="relative group flex items-center">
              <span className={`relative w-3.5 h-3.5 rounded-full border-2 transition ${s.id === stage ? 'bg-cyan border-cyan shadow-[0_0_12px_#06B6D4] scale-125' : s.id < stage ? 'bg-violet border-violet' : 'bg-slate-900 border-slate-500 hover:border-cyan'}`} />
              <span className="tele hidden md:block absolute left-6 text-[10.5px] whitespace-nowrap text-slate-400 group-hover:text-white pointer-events-none">10<sup>{s.exp}</sup> m</span>
            </button>
          ))}
        </div>
        <button aria-label="Tahap berikutnya" disabled={stage === 6} onClick={() => go(stage + 1)} className="hud-btn w-7 h-7 grid place-items-center disabled:opacity-30"><ChevronDown size={14} /></button>
      </div>

      {!cardOpen && (
        <button onClick={() => setCardOpen(true)} className="glass absolute z-20 rounded-full pl-3 pr-4 py-2 flex items-center gap-2 text-[12.5px] font-display max-md:left-12 max-md:bottom-[84px] md:left-[120px] md:bottom-[100px] hover:bg-white/10 transition">
          <PanelLeftOpen size={14} className="text-cyan" /><span className="tele text-cyan">{stage + 1}/7</span><span className="truncate max-w-[200px]">{st.title}</span>
        </button>
      )}
      {/* kartu narasi */}
      <AnimatePresence mode="wait">
        {cardOpen && <motion.div key={stage} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.35 }}
          className="glass absolute z-20 rounded-2xl p-4 md:p-5 max-md:left-12 max-md:right-2 max-md:bottom-[84px] max-md:max-h-[46dvh] md:left-[120px] md:bottom-[100px] md:w-[400px] md:max-h-[calc(100dvh-190px)] overflow-y-auto scroll-thin">
          <div className="flex items-center justify-between">
            <div className="tele text-[10px] uppercase tracking-[.2em] text-cyan">Tahap {stage + 1} / 7</div>
            <button aria-label="Sembunyikan kartu" title="Sembunyikan kartu" onClick={() => setCardOpen(false)} className="hud-btn w-7 h-7 grid place-items-center -mr-1"><PanelLeftClose size={14} /></button>
          </div>
          <h2 className="font-display text-xl md:text-2xl font-semibold text-white leading-tight mt-0.5">{st.title}</h2>

          <div className="mt-3 rounded-xl bg-white/[0.04] border border-white/10 p-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="tele text-lg text-white"><span className="block text-[9.5px] uppercase tracking-wider text-slate-500 font-normal">Skala pandang</span>10<sup className="text-[11px]">{st.exp}</sup> m</span>
              <span className="tele text-[11.5px] text-slate-300 text-right">{d.km}<br /><span className="text-cyan">{d.ly}</span></span>
            </div>
            <div className="relative h-1.5 rounded-full bg-white/10 mt-2.5">
              <motion.div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-electric via-violet to-cyan" animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
              <motion.div className="absolute -top-1 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_10px_#fff]" animate={{ left: `calc(${pct}% - 7px)` }} transition={{ duration: 0.8 }} />
            </div>
            <div className="tele flex justify-between text-[9.5px] text-slate-500 mt-1.5"><span>10⁶ m</span><span>10¹⁶ m</span><span>10²⁶ m</span></div>
          </div>

          <p className="text-[13.5px] text-slate-300 leading-relaxed mt-3">{st.narrative}</p>
          <p className="text-[12.5px] text-violet/90 mt-2 pl-3 border-l-2 border-violet/50 leading-relaxed">{st.fact}</p>

          <div className="mt-4 flex gap-2">
            <button onClick={() => setQOpen((o) => !o)} className="flex-1 hud-btn py-2 px-3 text-[12.5px] font-display flex items-center justify-center gap-1.5">
              <HelpCircle size={14} className="text-cyan" />{done.includes(key) ? 'Mini-pertanyaan ✓' : 'Mini-pertanyaan +20 XP'}
            </button>
            {stage < 6
              ? <button onClick={() => go(stage + 1)} className="flex-1 rounded-full py-2 px-3 text-[12.5px] font-display bg-gradient-to-r from-electric to-violet text-white hover:brightness-110 active:scale-95 transition">Lanjut ↓</button>
              : <button onClick={() => go(0)} className="flex-1 rounded-full py-2 px-3 text-[12.5px] font-display bg-white/10 hover:bg-white/15 transition">Ulang dari Bumi</button>}
          </div>

          <AnimatePresence>
            {qOpen && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-4 pt-4 border-t border-white/10">
                  <QuizCard quiz={st.quiz} onAnswer={(ok) => { if (ok) completeQuiz(key, 20, 'Cosmic Journey · ' + st.title) }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>}
      </AnimatePresence>
      <p className="hidden md:block absolute z-10 right-4 bottom-[110px] text-[11px] text-slate-500 text-right">Scroll mouse = pindah tahap · seret = putar kamera</p>
    </>
  )
}

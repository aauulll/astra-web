import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Sun, Orbit, Rocket, Sparkles, Brain, Telescope, Lock, ArrowLeft, RotateCcw } from 'lucide-react'
import { useAstra, XP_PER_LEVEL } from '../store'
import { MODULES, BADGES, type Module } from '../data/modules'
import { drawArt } from '../lib/art'
import QuizCard from './Quiz'

const ICONS = { sun: Sun, orbit: Orbit, rocket: Rocket, sparkles: Sparkles, brain: Brain, telescope: Telescope }

function Thumb({ kind, hue, ring }: { kind: any; hue: number; ring?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => { drawArt(ref.current!, kind, hue, 3, ring) }, [kind, hue, ring])
  return <canvas ref={ref} width={480} height={200} className="w-full h-24 md:h-28 object-cover rounded-xl" />
}
const ART: Record<string, { kind: string; hue: number; ring?: boolean }> = {
  solar: { kind: 'planet', hue: 0, ring: true }, stars: { kind: 'nebula', hue: 280 }, blackhole: { kind: 'blackhole', hue: 28 }, gravity: { kind: 'galaxy', hue: 215 },
}

function ModuleRunner({ m, onBack }: { m: Module; onBack: () => void }) {
  const done = useAstra((s) => s.completedQuizzes)
  const completeQuiz = useAstra((s) => s.completeQuiz)
  const key = 'module:' + m.id
  const claimed = done.includes(key)
  const [phase, setPhase] = useState<'learn' | 'quiz' | 'result'>('learn')
  const [q, setQ] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [earned, setEarned] = useState(0)

  const onAnswer = (ok: boolean) => { setAnswered(true); if (ok) setScore((s) => s + 1) }
  const next = () => {
    if (q + 1 < m.quiz.length) { setQ(q + 1); setAnswered(false); return }
    const final = score
    const xp = final * 20 + (final >= 2 ? 30 : 0)
    if (final >= 2 || final === m.quiz.length) { const ok = completeQuiz(key, xp, 'Modul ' + m.title); setEarned(ok ? xp : 0) } else setEarned(0)
    setPhase('result')
  }
  const retry = () => { setPhase('quiz'); setQ(0); setScore(0); setAnswered(false) }

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white mb-3"><ArrowLeft size={15} /> Semua modul</button>
      <div className="grid md:grid-cols-[1fr_1.2fr] gap-5">
        <div>
          <Thumb kind={ART[m.id].kind} hue={ART[m.id].hue} ring={ART[m.id].ring} />
          <div className="tele text-[10px] uppercase tracking-[.2em] mt-3" style={{ color: m.accent }}>Modul</div>
          <h3 className="font-display text-2xl text-white">{m.title}</h3>
          <p className="text-sm text-slate-400">{m.tagline}</p>
        </div>
        <div>
          <AnimatePresence mode="wait">
            {phase === 'learn' && (
              <motion.div key="learn" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h4 className="font-display text-sm text-white mb-2">Ringkasan</h4>
                <ul className="space-y-2.5">
                  {m.summary.map((s, i) => (
                    <li key={i} className="flex gap-3 text-[13.5px] text-slate-300 leading-relaxed"><span className="tele w-5 h-5 shrink-0 rounded-full grid place-items-center text-[11px] bg-white/10 text-white">{i + 1}</span>{s}</li>
                  ))}
                </ul>
                <button onClick={() => { setPhase('quiz'); setQ(0); setScore(0); setAnswered(false) }} className="mt-5 w-full rounded-xl py-3 font-display text-sm bg-gradient-to-r from-electric to-violet text-white hover:brightness-110 active:scale-[.98] transition">
                  {claimed ? 'Ulangi kuis (XP sudah diklaim)' : 'Mulai kuis (3 soal · hingga +90 XP)'}
                </button>
              </motion.div>
            )}
            {phase === 'quiz' && (
              <motion.div key={'quiz' + q} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                <QuizCard quiz={m.quiz[q]} onAnswer={onAnswer} index={q} total={m.quiz.length} />
                {answered && <button onClick={next} className="mt-4 rounded-full px-5 py-2 text-sm font-display bg-white/10 hover:bg-white/15 transition">{q + 1 < m.quiz.length ? 'Soal berikutnya →' : 'Lihat hasil'}</button>}
              </motion.div>
            )}
            {phase === 'result' && (
              <motion.div key="res" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
                <div className="tele text-5xl text-white">{score}<span className="text-slate-500">/{m.quiz.length}</span></div>
                <p className="font-display text-lg text-white mt-2">{score === m.quiz.length ? 'Sempurna! 🌟' : score >= 2 ? 'Bagus sekali!' : 'Ayo coba lagi'}</p>
                <p className="text-sm text-slate-400 mt-1">{earned > 0 ? `+${earned} XP diperoleh` : score >= 2 ? 'XP modul ini sudah pernah diklaim.' : 'Jawab minimal 2 benar untuk menyelesaikan modul.'}</p>
                <div className="flex gap-2 justify-center mt-5">
                  <button onClick={retry} className="hud-btn px-4 py-2 text-sm font-display flex items-center gap-1.5"><RotateCcw size={14} />Ulangi</button>
                  <button onClick={onBack} className="rounded-full px-4 py-2 text-sm font-display bg-gradient-to-r from-electric to-violet text-white">Modul lain</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default function Academy() {
  const mode = useAstra((s) => s.activeMode)
  const setMode = useAstra((s) => s.setMode)
  const xp = useAstra((s) => s.xp)
  const level = useAstra((s) => s.level)
  const badges = useAstra((s) => s.badges)
  const done = useAstra((s) => s.completedQuizzes)
  const reset = useAstra((s) => s.resetProgress)
  const [open, setOpen] = useState<string | null>(null)
  const into = xp % XP_PER_LEVEL
  const m = MODULES.find((x) => x.id === open)

  return (
    <AnimatePresence>
      {mode === 'academy' && (
        <motion.section initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          className="absolute z-30 inset-x-2 top-[64px] bottom-[84px] md:inset-x-[max(16px,calc(50%-520px))] md:top-[76px] md:bottom-[100px] glass rounded-3xl overflow-hidden flex flex-col bg-slate-950/70">
          <div className="flex items-center justify-between gap-3 px-5 md:px-7 py-4 border-b border-white/10">
            <div>
              <div className="tele text-[10px] uppercase tracking-[.25em] text-cyan">Cosmic Academy</div>
              <h2 className="font-display text-xl md:text-2xl text-white">Belajar, kuis, dan kumpulkan lencana</h2>
            </div>
            <button aria-label="Tutup" onClick={() => setMode('explore')} className="hud-btn w-9 h-9 grid place-items-center shrink-0"><X size={16} /></button>
          </div>
          <div className="overflow-y-auto scroll-thin p-5 md:p-7 flex-1">
            {m ? <ModuleRunner key={m.id} m={m} onBack={() => setOpen(null)} /> : (
              <>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full grid place-items-center bg-gradient-to-br from-electric to-violet tele text-xl font-bold shadow-[0_0_24px_#8B5CF666]">{level}</div>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm"><span className="font-display text-white">Level {level}</span><span className="tele text-slate-300">{xp} XP · {into}/{XP_PER_LEVEL}</span></div>
                    <div className="h-2 rounded-full bg-white/10 mt-2 overflow-hidden"><motion.div className="h-full bg-gradient-to-r from-electric via-violet to-cyan" animate={{ width: `${(into / XP_PER_LEVEL) * 100}%` }} /></div>
                  </div>
                </div>

                <h3 className="font-display text-white mt-6 mb-3">Modul belajar</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {MODULES.map((mod) => {
                    const ok = done.includes('module:' + mod.id)
                    return (
                      <button key={mod.id} onClick={() => setOpen(mod.id)} className="text-left rounded-2xl bg-white/[0.04] border border-white/10 hover:border-white/30 hover:bg-white/[0.07] p-3 transition group">
                        <Thumb kind={ART[mod.id].kind} hue={ART[mod.id].hue} ring={ART[mod.id].ring} />
                        <div className="flex items-start justify-between mt-3 gap-2">
                          <div><div className="font-display text-white">{mod.title}</div><div className="text-[12.5px] text-slate-400">{mod.tagline}</div></div>
                          <span className={`tele text-[10.5px] px-2 py-0.5 rounded-full border whitespace-nowrap ${ok ? 'border-emerald-400/60 text-emerald-300' : 'border-white/15 text-slate-400'}`}>{ok ? 'Selesai ✓' : '3 soal'}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>

                <h3 className="font-display text-white mt-7 mb-3">Achievement <span className="tele text-slate-500 text-sm">{badges.length}/{BADGES.length}</span></h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {BADGES.map((b) => {
                    const on = badges.includes(b.id), Icon = ICONS[b.icon]
                    return (
                      <div key={b.id} className={`rounded-2xl border p-3 flex gap-3 items-center ${on ? 'border-cyan/40 bg-cyan/10' : 'border-white/10 bg-white/[0.03]'}`}>
                        <div className={`w-10 h-10 rounded-full grid place-items-center shrink-0 ${on ? 'bg-gradient-to-br from-cyan to-violet text-white shadow-[0_0_16px_#06B6D488]' : 'bg-white/5 text-slate-500'}`}>{on ? <Icon size={18} /> : <Lock size={15} />}</div>
                        <div><div className={`font-display text-[13px] ${on ? 'text-white' : 'text-slate-400'}`}>{b.name}</div><div className="text-[11px] text-slate-500 leading-snug">{b.desc}</div></div>
                      </div>
                    )
                  })}
                </div>
                <button onClick={() => { if (confirm('Reset semua XP dan progres?')) reset() }} className="mt-6 text-[11px] text-slate-500 hover:text-rose-300">Reset progres</button>
              </>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

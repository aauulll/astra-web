import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, Volume2, VolumeX } from 'lucide-react'
import { useAstra, XP_PER_LEVEL } from '../store'
import { setAmbient } from '../lib/audio'

const MODE_LABEL = { explore: 'Explore', journey: 'Cosmic Journey', lab: 'Space Lab', academy: 'Academy' } as const

export default function TopBar() {
  const mode = useAstra((s) => s.activeMode)
  const filter = useAstra((s) => s.exploreFilter)
  const xp = useAstra((s) => s.xp)
  const level = useAstra((s) => s.level)
  const sound = useAstra((s) => s.soundOn)
  const setSound = useAstra((s) => s.setSound)
  const openDaily = useAstra((s) => s.openDaily)
  useEffect(() => { setAmbient(sound) }, [sound])
  const into = xp % XP_PER_LEVEL

  return (
    <header className="absolute z-20 top-0 inset-x-0 p-3 md:p-4 flex items-start justify-between gap-2 pointer-events-none">
      <div className="pointer-events-auto glass rounded-2xl pl-3 pr-4 py-2 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full grid place-items-center bg-gradient-to-br from-electric to-violet shadow-[0_0_18px_#3B82F688]">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.5" /><path d="M3 12h2.5M18.5 12H21M12 3v2.5M12 18.5V21" opacity=".7" /></svg>
        </div>
        <div className="leading-none">
          <div className="font-display font-bold tracking-[.28em] text-[15px] text-white">ASTRA</div>
          <div className="hidden sm:block text-[10px] text-slate-400 mt-1 italic">Learn Beyond The Stars</div>
        </div>
        <div className="hidden sm:flex items-center gap-2 pl-3 ml-1 border-l border-white/10">
          <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-60" /><span className="relative inline-flex rounded-full h-2 w-2 bg-cyan" /></span>
          <span className="tele text-[11px] uppercase tracking-widest text-cyan">{MODE_LABEL[mode]}{mode === 'explore' ? ` · ${filter === 'solar' ? 'Tata Surya' : 'Deep Space'}` : ''}</span>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        <div className="glass rounded-full pl-3 pr-3.5 py-1.5 flex items-center gap-2.5" title={`${into}/${XP_PER_LEVEL} XP menuju level berikutnya`}>
          <span className="tele text-[12px] font-semibold text-white whitespace-nowrap">LVL {level} <span className="text-slate-500">•</span> {xp} XP</span>
          <div className="hidden sm:block w-16 h-1.5 rounded-full bg-white/10 overflow-hidden"><motion.div className="h-full bg-gradient-to-r from-electric via-violet to-cyan" animate={{ width: `${(into / XP_PER_LEVEL) * 100}%` }} /></div>
        </div>
        <button onClick={() => openDaily(true)} className="hud-btn h-9 px-3 flex items-center gap-2 text-[12px] font-display" aria-label="Cosmic Daily">
          <CalendarDays size={15} className="text-cyan" /><span className="hidden sm:inline">Cosmic Daily</span>
        </button>
        <button onClick={() => setSound(!sound)} className="hud-btn w-9 h-9 grid place-items-center" aria-label="Ambient sound" aria-pressed={sound}>
          {sound ? <Volume2 size={15} className="text-cyan" /> : <VolumeX size={15} className="text-slate-400" />}
        </button>
      </div>
    </header>
  )
}

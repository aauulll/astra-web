import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Zap, Award, ChevronsUp } from 'lucide-react'
import { useAstra } from '../store'
import { BADGES } from '../data/modules'

export default function Toasts() {
  const toasts = useAstra((s) => s.toasts)
  const levelUp = useAstra((s) => s.levelUp)
  const clear = useAstra((s) => s.clearLevelUp)
  useEffect(() => { if (levelUp) { const t = setTimeout(clear, 2600); return () => clearTimeout(t) } }, [levelUp, clear])
  return (
    <>
      <div className="fixed z-[60] top-[68px] md:top-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.filter((t) => t.kind !== 'level').map((t) => {
            const badge = t.kind === 'badge' ? BADGES.find((b) => b.id === t.sub) : null
            return (
              <motion.div key={t.id} initial={{ opacity: 0, y: -14, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
                className={`glass rounded-full pl-3 pr-4 py-2 flex items-center gap-2.5 text-sm ${t.kind === 'badge' ? 'border-cyan/50 shadow-[0_0_24px_#06B6D455]' : ''}`}>
                {t.kind === 'xp' ? <Zap size={15} className="text-amber-300" /> : <Award size={16} className="text-cyan" />}
                <span className="tele font-semibold text-white">{badge ? badge.name : t.title}</span>
                <span className="text-[11.5px] text-slate-400 max-w-[200px] truncate">{badge ? 'Achievement terbuka!' : t.sub}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {levelUp && (
          <motion.div key="lvl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={clear} className="fixed inset-0 z-[70] grid place-items-center bg-black/40 backdrop-blur-[2px] cursor-pointer">
            <motion.div initial={{ scale: 0.4, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12 }} className="text-center">
              <motion.div animate={{ boxShadow: ['0 0 40px #8B5CF6', '0 0 110px #06B6D4', '0 0 40px #8B5CF6'] }} transition={{ repeat: Infinity, duration: 1.6 }} className="w-36 h-36 rounded-full mx-auto grid place-items-center bg-gradient-to-br from-electric via-violet to-cyan">
                <span className="tele text-6xl font-bold text-white">{levelUp}</span>
              </motion.div>
              <div className="font-display tracking-[.4em] text-white text-xl mt-6 flex items-center justify-center gap-2"><ChevronsUp size={22} className="text-cyan" />LEVEL UP</div>
              <div className="text-slate-300 text-sm mt-1">Terus jelajahi semesta!</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

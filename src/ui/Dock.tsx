import { motion } from 'framer-motion'
import { Compass, Rocket, FlaskConical, GraduationCap } from 'lucide-react'
import { useAstra, type Mode } from '../store'

const ITEMS: { id: Mode; label: string; Icon: typeof Compass }[] = [
  { id: 'explore', label: 'Explore', Icon: Compass },
  { id: 'journey', label: 'Cosmic Journey', Icon: Rocket },
  { id: 'lab', label: 'Space Lab', Icon: FlaskConical },
  { id: 'academy', label: 'Academy', Icon: GraduationCap },
]

export default function Dock() {
  const mode = useAstra((s) => s.activeMode)
  const setMode = useAstra((s) => s.setMode)
  return (
    <nav className="absolute z-40 bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 glass rounded-2xl p-1.5 flex gap-1 shadow-2xl shadow-black/50" aria-label="Mode navigasi">
      {ITEMS.map(({ id, label, Icon }) => {
        const on = mode === id
        return (
          <button key={id} onClick={() => setMode(id)} aria-current={on} className={`relative px-3 md:px-4 py-2 rounded-xl flex flex-col md:flex-row items-center gap-0.5 md:gap-2 transition ${on ? 'text-white' : 'text-slate-400 hover:text-white'}`}>
            {on && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-xl bg-gradient-to-br from-electric/30 to-violet/30 border border-white/15" transition={{ type: 'spring', damping: 26, stiffness: 320 }} />}
            <Icon size={18} className="relative" />
            <span className="relative font-display text-[10px] md:text-[13px] whitespace-nowrap">{label.replace('Cosmic ', 'Cosmic\u00A0')}</span>
          </button>
        )
      })}
    </nav>
  )
}

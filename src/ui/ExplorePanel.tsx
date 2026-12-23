import { Pause, Play } from 'lucide-react'
import { useAstra } from '../store'

function Seg<T extends string | number>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { v: T; label: React.ReactNode; title?: string }[] }) {
  return (
    <div className="flex rounded-full bg-white/5 border border-white/10 p-0.5">
      {items.map((it) => (
        <button key={String(it.v)} title={it.title} onClick={() => onChange(it.v)} className={`tele px-3 py-1 rounded-full text-[11.5px] transition ${value === it.v ? 'bg-gradient-to-r from-electric to-violet text-white shadow' : 'text-slate-300 hover:text-white'}`}>{it.label}</button>
      ))}
    </div>
  )
}

export default function ExplorePanel() {
  const filter = useAstra((s) => s.exploreFilter)
  const setFilter = useAstra((s) => s.setExploreFilter)
  const scale = useAstra((s) => s.scaleMode)
  const setScale = useAstra((s) => s.setScaleMode)
  const speed = useAstra((s) => s.speed)
  const setSpeed = useAstra((s) => s.setSpeed)
  const selected = useAstra((s) => s.selectedObject)
  return (
    <div className={`${selected ? 'max-md:hidden ' : ''}glass absolute z-20 rounded-2xl p-3 flex flex-col gap-2.5 max-md:left-2 max-md:right-2 max-md:top-[64px] md:left-4 md:top-[76px] md:w-[262px]`}>
      <Seg value={filter} onChange={setFilter} items={[{ v: 'solar', label: 'Solar System' }, { v: 'deep', label: 'Deep Space' }]} />
      {filter === 'solar' && (
        <>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Skala</div>
            <Seg value={scale} onChange={setScale} items={[{ v: 'explore', label: 'Eksplorasi', title: 'Jarak dirapatkan' }, { v: 'relative', label: 'Skala Relatif', title: 'Jarak orbit proporsional (1 AU = 10 unit)' }]} />
            <p className="text-[10.5px] text-slate-500 mt-1.5 leading-snug">{scale === 'explore' ? 'Jarak dirapatkan agar mudah dilihat.' : 'Jarak orbit sebanding aslinya. Ukuran planet tetap diperbesar.'}</p>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Kecepatan orbit</div>
            <div className="flex items-center gap-2">
              <button aria-label={speed === 0 ? 'Lanjutkan' : 'Jeda'} onClick={() => setSpeed(speed === 0 ? 1 : 0)} className="hud-btn w-8 h-8 grid place-items-center shrink-0">{speed === 0 ? <Play size={14} /> : <Pause size={14} />}</button>
              <Seg value={speed} onChange={setSpeed} items={[{ v: 1, label: '1×' }, { v: 5, label: '5×' }, { v: 20, label: '20×' }]} />
            </div>
          </div>
        </>
      )}
      <p className="text-[10.5px] text-slate-500 leading-snug">Seret untuk memutar · scroll/cubit untuk zoom · klik objek untuk detail.</p>
    </div>
  )
}

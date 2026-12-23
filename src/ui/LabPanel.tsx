import { Eraser, Orbit, Star, Circle, Sparkles } from 'lucide-react'
import { useLab, type LabTool } from '../lab/labStore'
import { useAstra } from '../store'

export default function LabPanel() {
  const { tool, setTool, starMass, setStarMass, simSpeed, setSimSpeed, run, count } = useLab()
  const launches = useAstra((s) => s.labLaunches)
  const tools: { id: LabTool; label: string; Icon: typeof Star }[] = [
    { id: 'star', label: 'Bintang', Icon: Star }, { id: 'planet', label: 'Planet', Icon: Circle }, { id: 'asteroid', label: 'Asteroid', Icon: Sparkles },
  ]
  return (
    <div className="glass absolute z-20 rounded-2xl p-3.5 flex flex-col gap-3 max-md:left-2 max-md:right-2 max-md:top-[64px] md:left-4 md:top-[76px] md:w-[290px]">
      <div className="flex items-center justify-between">
        <span className="font-display text-sm text-white whitespace-nowrap">Space Lab</span>
        <span className="tele text-[10.5px] text-slate-400 text-right">{count} benda · {launches}/10 peluncuran</span>
      </div>
      <div className="flex rounded-full bg-white/5 border border-white/10 p-0.5">
        {tools.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setTool(id)} className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[12px] font-display transition ${tool === id ? 'bg-gradient-to-r from-electric to-violet text-white' : 'text-slate-300 hover:text-white'}`}><Icon size={12} />{label}</button>
        ))}
      </div>
      <p className="text-[11px] text-slate-400 leading-snug">{tool === 'star' ? 'Klik di layar untuk meletakkan bintang bermassa besar.' : 'Tekan & seret dari titik awal: arah dan panjang tarikan = vektor kecepatan. Titik-titik menunjukkan prediksi lintasan.'}</p>
      <label className="block">
        <div className="flex justify-between text-[11px] text-slate-300"><span>Massa bintang</span><span className="tele">{starMass}</span></div>
        <input type="range" min={300} max={6000} step={50} value={starMass} onChange={(e) => setStarMass(+e.target.value)} className="w-full" />
      </label>
      <label className="block">
        <div className="flex justify-between text-[11px] text-slate-300"><span>Kecepatan simulasi</span><span className="tele">{simSpeed === 0 ? 'Jeda' : simSpeed.toFixed(2) + '×'}</span></div>
        <input type="range" min={0} max={4} step={0.25} value={simSpeed} onChange={(e) => setSimSpeed(+e.target.value)} className="w-full" />
      </label>
      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => run('clear')} className="hud-btn py-2 text-[11.5px] font-display flex items-center justify-center gap-1"><Eraser size={12} />Clear</button>
        <button onClick={() => run('binary')} className="hud-btn py-2 text-[11.5px] font-display flex items-center justify-center gap-1 leading-tight text-center"><Orbit size={12} />Binary</button>
        <button onClick={() => run('solar')} className="hud-btn py-2 text-[11.5px] font-display flex items-center justify-center gap-1 leading-tight text-center"><Orbit size={12} />Solar</button>
      </div>
    </div>
  )
}

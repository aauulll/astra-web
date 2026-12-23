import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import type { Quiz } from '../data/objects'

/** Satu soal pilihan ganda. onAnswer dipanggil sekali per jawaban. */
export default function QuizCard({ quiz, onAnswer, index, total }: { quiz: Quiz; onAnswer: (correct: boolean) => void; index?: number; total?: number }) {
  const [sel, setSel] = useState<number | null>(null)
  const done = sel !== null
  return (
    <div>
      {index !== undefined && <div className="tele text-[11px] uppercase tracking-widest text-cyan mb-2">Soal {index + 1} / {total}</div>}
      <p className="font-display text-[17px] leading-snug text-white mb-4">{quiz.q}</p>
      <div className="space-y-2">
        {quiz.options.map((o, i) => {
          const isAns = i === quiz.answer, isSel = sel === i
          const cls = !done ? 'border-white/10 hover:border-cyan/60 hover:bg-white/5' : isAns ? 'border-emerald-400/70 bg-emerald-400/10' : isSel ? 'border-rose-400/70 bg-rose-400/10' : 'border-white/5 opacity-50'
          return (
            <button key={i} disabled={done} onClick={() => { setSel(i); onAnswer(i === quiz.answer) }}
              className={`w-full text-left text-sm px-3.5 py-2.5 rounded-xl border transition flex items-center gap-3 ${cls}`}>
              <span className="tele w-5 h-5 rounded-full border border-white/20 text-[11px] grid place-items-center shrink-0">
                {done && isAns ? <Check size={12} className="text-emerald-300" /> : done && isSel ? <X size={12} className="text-rose-300" /> : String.fromCharCode(65 + i)}
              </span>
              <span>{o}</span>
            </button>
          )
        })}
      </div>
      {done && (
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-[13px] text-slate-300 leading-relaxed">
          <b className={sel === quiz.answer ? 'text-emerald-300' : 'text-rose-300'}>{sel === quiz.answer ? 'Benar! ' : 'Belum tepat. '}</b>{quiz.explain}
        </motion.p>
      )}
    </div>
  )
}

import { create } from 'zustand'

export type LabTool = 'star' | 'planet' | 'asteroid'
interface LabState {
  tool: LabTool
  starMass: number
  simSpeed: number
  cmd: { nonce: number; type: 'clear' | 'binary' | 'solar' } | null
  count: number
  setTool: (t: LabTool) => void
  setStarMass: (m: number) => void
  setSimSpeed: (s: number) => void
  run: (type: 'clear' | 'binary' | 'solar') => void
  setCount: (n: number) => void
}
let n = 1
export const useLab = create<LabState>((set) => ({
  tool: 'planet', starMass: 1500, simSpeed: 1, cmd: { nonce: 0, type: 'solar' }, count: 0,
  setTool: (tool) => set({ tool }),
  setStarMass: (starMass) => set({ starMass }),
  setSimSpeed: (simSpeed) => set({ simSpeed }),
  run: (type) => set({ cmd: { nonce: n++, type } }),
  setCount: (count) => set({ count }),
}))

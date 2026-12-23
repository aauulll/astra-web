import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { OBJECT_MAP } from './data/objects'

export type Mode = 'explore' | 'journey' | 'lab' | 'academy'
export type ScaleMode = 'explore' | 'relative'
export type ExploreFilter = 'solar' | 'deep'

export interface Toast { id: number; kind: 'xp' | 'badge' | 'level'; title: string; sub?: string }

export const XP_PER_LEVEL = 150
export const levelFromXp = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1

export interface CamCmd { nonce: number; pos: [number, number, number]; target: [number, number, number]; dur: number }

interface AstraState {
  activeMode: Mode
  selectedObject: string | null
  xp: number
  level: number
  completedQuizzes: string[]
  scaleMode: ScaleMode
  exploreFilter: ExploreFilter
  speed: number // 0 = pause
  visited: string[]
  labLaunches: number
  maxJourneyStage: number
  badges: string[]
  dailyOpened: boolean
  // sementara (tidak disimpan)
  journeyStage: number
  journeyCardOpen: boolean
  setJourneyCardOpen: (b: boolean) => void
  dailyOpen: boolean
  soundOn: boolean
  toasts: Toast[]
  levelUp: number | null
  camCmd: CamCmd | null
  setMode: (m: Mode) => void
  selectObject: (id: string | null) => void
  setScaleMode: (s: ScaleMode) => void
  setExploreFilter: (f: ExploreFilter) => void
  setSpeed: (s: number) => void
  setJourneyStage: (i: number) => void
  openDaily: (b: boolean) => void
  setSound: (b: boolean) => void
  addXp: (amount: number, reason?: string) => void
  completeQuiz: (key: string, xp: number, label: string) => boolean
  addLabLaunch: () => void
  unlockBadge: (id: string) => void
  pushToast: (t: Omit<Toast, 'id'>) => void
  dismissToast: (id: number) => void
  clearLevelUp: () => void
  flyTo: (pos: [number, number, number], target: [number, number, number], dur?: number) => void
  resetProgress: () => void
}

let toastId = 1
let camNonce = 1

export const useAstra = create<AstraState>()(
  persist(
    (set, get) => ({
      activeMode: 'explore',
      selectedObject: null,
      xp: 0,
      level: 1,
      completedQuizzes: [],
      scaleMode: 'explore',
      exploreFilter: 'solar',
      speed: 1,
      visited: [],
      labLaunches: 0,
      maxJourneyStage: 0,
      badges: [],
      dailyOpened: false,
      journeyStage: 0,
      journeyCardOpen: true,
      setJourneyCardOpen: (b) => set({ journeyCardOpen: b }),
      dailyOpen: false,
      soundOn: false,
      toasts: [],
      levelUp: null,
      camCmd: null,

      setMode: (m) => {
        set({ activeMode: m, selectedObject: null })
      },
      selectObject: (id) => {
        set({ selectedObject: id })
        if (id && !get().visited.includes(id)) {
          const visited = [...get().visited, id]
          set({ visited })
          const deepSeen = visited.filter((v) => OBJECT_MAP[v]?.group === 'deep').length
          if (visited.length >= 5) get().unlockBadge('solar-explorer')
          if (deepSeen >= 3) get().unlockBadge('deep-voyager')
        }
      },
      setScaleMode: (s) => set({ scaleMode: s }),
      setExploreFilter: (f) => set({ exploreFilter: f, selectedObject: null }),
      setSpeed: (s) => set({ speed: s }),
      setJourneyStage: (i) => {
        const stage = Math.max(0, Math.min(6, i))
        set({ journeyStage: stage })
        if (stage > get().maxJourneyStage) set({ maxJourneyStage: stage })
        if (stage === 6) get().unlockBadge('cosmic-traveler')
      },
      openDaily: (b) => {
        set({ dailyOpen: b })
        if (b) {
          set({ dailyOpened: true })
          get().unlockBadge('daily-stargazer')
        }
      },
      setSound: (b) => set({ soundOn: b }),
      addXp: (amount, reason) => {
        const before = get().level
        const xp = get().xp + amount
        const level = levelFromXp(xp)
        set({ xp, level })
        get().pushToast({ kind: 'xp', title: `+${amount} XP`, sub: reason })
        if (level > before) {
          set({ levelUp: level })
          get().pushToast({ kind: 'level', title: `Level ${level}!`, sub: 'Kamu naik level' })
        }
      },
      completeQuiz: (key, xp, label) => {
        if (get().completedQuizzes.includes(key)) return false
        set({ completedQuizzes: [...get().completedQuizzes, key] })
        get().addXp(xp, label)
        const modules = get().completedQuizzes.filter((k) => k.startsWith('module:')).length
        if (modules >= 3) get().unlockBadge('quiz-master')
        return true
      },
      addLabLaunch: () => {
        const n = get().labLaunches + 1
        set({ labLaunches: n })
        if (n >= 10) get().unlockBadge('gravity-master')
      },
      unlockBadge: (id) => {
        if (get().badges.includes(id)) return
        set({ badges: [...get().badges, id] })
        get().pushToast({ kind: 'badge', title: 'Achievement terbuka', sub: id })
      },
      pushToast: (t) => {
        const id = toastId++
        set({ toasts: [...get().toasts, { ...t, id }] })
        setTimeout(() => get().dismissToast(id), 3800)
      },
      dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
      clearLevelUp: () => set({ levelUp: null }),
      flyTo: (pos, target, dur = 1.8) => set({ camCmd: { nonce: camNonce++, pos, target, dur } }),
      resetProgress: () =>
        set({ xp: 0, level: 1, completedQuizzes: [], visited: [], labLaunches: 0, maxJourneyStage: 0, badges: [], dailyOpened: false }),
    }),
    {
      name: 'astra-progress-v1',
      partialize: (s) => ({
        xp: s.xp, level: s.level, completedQuizzes: s.completedQuizzes, scaleMode: s.scaleMode,
        visited: s.visited, labLaunches: s.labLaunches, maxJourneyStage: s.maxJourneyStage,
        badges: s.badges, dailyOpened: s.dailyOpened,
      }),
    },
  ),
)

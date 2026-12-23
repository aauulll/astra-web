import { useEffect } from 'react'
import { useAstra } from './store'
import Viewport from './scene/Viewport'
import LabCanvas from './lab/LabCanvas'
import TopBar from './ui/TopBar'
import Dock from './ui/Dock'
import ExplorePanel from './ui/ExplorePanel'
import JourneyPanel from './ui/JourneyPanel'
import LabPanel from './ui/LabPanel'
import ObjectDrawer from './ui/ObjectDrawer'
import Academy from './ui/Academy'
import DailyModal from './ui/DailyModal'
import Toasts from './ui/Toasts'

export default function App() {
  const mode = useAstra((s) => s.activeMode)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const s = useAstra.getState()
      if (s.dailyOpen) s.openDaily(false)
      else if (s.selectedObject) s.selectObject(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="relative w-full h-full overflow-hidden bg-void">
      {mode === 'lab' ? <LabCanvas /> : <Viewport />}
      <TopBar />
      {mode === 'explore' && <ExplorePanel />}
      {mode === 'journey' && <JourneyPanel />}
      {mode === 'lab' && <LabPanel />}
      {mode === 'explore' && <ObjectDrawer />}
      <Academy />
      <Dock />
      <DailyModal />
      <Toasts />
    </div>
  )
}

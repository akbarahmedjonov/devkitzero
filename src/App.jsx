import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LandingPage from './components/landing/LandingPage.jsx'
import Workspace from './components/workspace/Workspace.jsx'

export default function App() {
  const [phase, setPhase] = useState('landing')
  const [initialTool, setInitialTool] = useState('password')

  const launch = useCallback((tool) => {
    setInitialTool(tool || 'password')
    setPhase('workspace')
  }, [])
  const goHome = useCallback(() => setPhase('landing'), [])

  useEffect(() => {
    if (phase === 'landing') document.body.style.overflow = 'auto'
    else document.body.style.overflow = 'hidden'
  }, [phase])

  return (
    <div className="min-h-dvh bg-background">
      <AnimatePresence mode="wait">
        {phase === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          >
            <LandingPage onLaunchTool={launch} />
          </motion.div>
        ) : (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="h-dvh overflow-hidden"
          >
            <Workspace onHome={goHome} initialTool={initialTool} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

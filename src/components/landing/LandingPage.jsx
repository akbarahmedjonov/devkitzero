import { useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Shield, KeyRound, Braces, Search, Link2, Palette, DollarSign, Droplets } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const tools = [
  { id: 'password', icon: Shield, label: 'Password Strength', desc: 'Real-time entropy & crack time' },
  { id: 'jwt', icon: KeyRound, label: 'JWT Tool', desc: 'Decode & encode JSON Web Tokens' },
  { id: 'json', icon: Braces, label: 'JSON Formatter', desc: 'Format, validate & syntax highlight' },
  { id: 'regex', icon: Search, label: 'Regex Tester', desc: 'Live pattern matching with highlights' },
  { id: 'slug', icon: Link2, label: 'Text to Slug', desc: 'SEO-friendly slug builder' },
  { id: 'ui', icon: Palette, label: 'UI Kit Generator', desc: 'Theme preview with accent color' },
  { id: 'salary', icon: DollarSign, label: 'Underpaid Calc', desc: 'Salary breakdown tool' },
  { id: 'color', icon: Droplets, label: 'Color Converter', desc: 'HEX, RGB, HSL, OKLCH & contrast' },
]

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

function ToolCard({ tool, onLaunch }) {
  const cardRef = useRef(null)
  const [pos, setPos] = useState({ x: 50, y: 50 })
  const [hover, setHover] = useState(false)

  const handleMove = useCallback((e) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setPos({ x, y })
  }, [])

  return (
    <motion.div variants={item}>
      <div
        ref={cardRef}
        className="relative rounded-xl overflow-hidden group cursor-pointer h-full"
        onMouseMove={handleMove}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onClick={() => onLaunch(tool.id)}
      >
        <Card className="relative z-10 h-full border transition-colors group-hover:border-foreground/20 bg-transparent">
          <CardContent className="flex flex-col items-center justify-center text-center p-4 sm:p-5 h-full">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground mb-2 sm:mb-3 group-hover:scale-110 transition-transform">
              <tool.icon className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <span className="text-xs sm:text-sm font-medium leading-tight">{tool.label}</span>
            <span className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">{tool.desc}</span>
          </CardContent>
        </Card>
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{ opacity: hover ? 1 : 0 }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(120px circle at ${pos.x}% ${pos.y}%, hsl(var(--primary) / 0.1), transparent 60%)`,
            }}
          />
        </div>
      </div>
    </motion.div>
  )
}

export default function LandingPage({ onLaunchTool }) {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_60%_40%_at_50%_20%,hsl(var(--primary)/0.06),transparent)]" />

      <header className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-6xl mx-auto">
        <span className="flex items-center gap-2 font-mono text-base sm:text-lg font-bold tracking-tight">
          <img src="/logo.svg" className="h-5 w-5 sm:h-6 sm:w-6" alt="devkit.zero" />
          devkit.zero
        </span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => document.documentElement.classList.toggle('dark')}
            className="text-muted-foreground hover:text-foreground transition-colors"
            title="Toggle theme"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dark:hidden"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hidden dark:block"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          </button>
        </div>
      </header>

      <main className="flex flex-col items-center px-4 sm:px-6 pt-16 sm:pt-20 pb-20 sm:pb-24 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center max-w-2xl"
        >
          <span className="inline-block px-3 py-1 rounded-full border text-xs font-mono text-muted-foreground mb-4 sm:mb-6">
            v0.1.0 &middot; fully client-side
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight">
            Stop Googling. Start building.
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-3 sm:mt-4 text-base sm:text-lg text-muted-foreground"
          >
            The tools you Google every day. Finally in one place.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="mt-6 sm:mt-8"
          >
            <Button size="lg" onClick={() => onLaunchTool()}>
              Launch Workspace
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="mt-16 sm:mt-24 w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {tools.map((t) => (
            <ToolCard key={t.id} tool={t} onLaunch={onLaunchTool} />
          ))}
        </motion.div>
      </main>
    </div>
  )
}

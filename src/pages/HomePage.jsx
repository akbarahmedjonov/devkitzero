import { useRef, useState, useCallback, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Pin } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSearch } from '../lib/search.js'
import tools from '../tools/index.js'

const STORAGE_KEY = 'devkit-pinned-tools'

function loadPins() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function savePins(pins) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pins))
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } }
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

function ToolCard({ tool, pinned, onTogglePin }) {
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

  const handlePinClick = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    onTogglePin(tool.slug)
  }, [tool.slug, onTogglePin])

  return (
    <motion.div variants={item} layout>
      <Link
        to={`/tools/${tool.slug}`}
        className="relative block h-full group"
      >
        <div
          ref={cardRef}
          className="relative h-full"
          onMouseMove={handleMove}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          {/* Spotlight */}
          <div
            className="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-300"
            style={{ opacity: hover ? 1 : 0 }}
          >
            <div
              className="w-full h-full rounded-xl"
              style={{
                background: `radial-gradient(280px circle at ${pos.x}% ${pos.y}%, hsl(var(--primary) / 0.12), transparent 60%)`,
              }}
            />
          </div>

          {/* Card */}
          <div className="relative z-10 h-full rounded-xl border bg-card transition-all duration-200 group-hover:border-foreground/20 group-hover:shadow-lg group-hover:shadow-foreground/5">
            {/* Pin button */}
            <button
              onClick={handlePinClick}
              className={`absolute top-2 right-2 flex items-center justify-center h-6 w-6 rounded-md transition-colors ${
                pinned
                  ? 'text-primary'
                  : 'text-muted-foreground/40 opacity-0 group-hover:opacity-100'
              } hover:text-primary hover:bg-accent/50`}
              title={pinned ? 'Unpin tool' : 'Pin tool to top'}
            >
              <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-primary' : ''}`} />
            </button>

            <div className="flex flex-col items-center justify-center text-center p-4 sm:p-5 h-full">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground mb-2 sm:mb-3 group-hover:scale-110 transition-transform font-mono text-xs sm:text-sm font-bold">
                {tool.icon}
              </div>
              <span className="text-xs sm:text-sm font-medium leading-tight">{tool.name}</span>
              <span className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">{tool.description}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default function HomePage() {
  const { theme, setTheme } = useTheme()
  const { openSearch, modKey } = useSearch()
  const [query, setQuery] = useState('')
  const [pins, setPins] = useState(loadPins)
  const inputRef = useRef(null)

  useEffect(() => {
    document.title = 'DevKit – Developer Tools'
  }, [])

  useEffect(() => {
    savePins(pins)
  }, [pins])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const togglePin = useCallback((slug) => {
    setPins(prev =>
      prev.includes(slug)
        ? prev.filter(s => s !== slug)
        : [...prev, slug]
    )
  }, [])

  const filtered = useMemo(() => {
    let list = tools
    if (query.trim()) {
      const q = query.toLowerCase().trim()
      list = list.filter(
        t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      )
    }
    return [...list].sort((a, b) => {
      const aPinned = pins.includes(a.slug)
      const bPinned = pins.includes(b.slug)
      if (aPinned && !bPinned) return -1
      if (!aPinned && bPinned) return 1
      return 0
    })
  }, [query, pins])

  const clear = useCallback(() => {
    setQuery('')
    inputRef.current?.focus()
  }, [])

  return (
    <div className="relative min-h-dvh bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_60%_40%_at_50%_20%,hsl(var(--primary)/0.06),transparent)]" />

      <header className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-6xl mx-auto">
        <span className="flex items-center gap-2 font-mono text-base sm:text-lg font-bold tracking-tight">
          <img src="/logo.svg" className="h-5 w-5 sm:h-6 sm:w-6" alt="devkit.zero" />
          devkit.zero
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={openSearch}
            className="flex items-center gap-1 rounded-lg border border-input px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all"
            title={`${modKey}+K — Quick search`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            {modKey}K
          </button>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-muted-foreground hover:text-foreground transition-colors"
            title="Toggle theme"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dark:hidden"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hidden dark:block"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          </button>
        </div>
      </header>

      <main className="flex flex-col items-center px-4 sm:px-6 pt-10 sm:pt-14 pb-20 sm:pb-24 max-w-6xl mx-auto">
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
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-muted-foreground">
            The tools you Google every day. Finally in one place.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-10 sm:mt-12 w-full max-w-md sm:max-w-lg md:max-w-xl"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search tools... (e.g. JSON, color, regex)"
              className="w-full h-11 pl-10 pr-10 rounded-xl border bg-card text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-shadow"
            />
            {query && (
              <button
                onClick={clear}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                tabIndex={-1}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </motion.div>

        <div className="mt-10 sm:mt-14 w-full">
          <AnimatePresence mode="wait">
            {filtered.length > 0 ? (
              <motion.div
                key="grid"
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
              >
                {filtered.map((t) => (
                  <ToolCard key={t.slug} tool={t} pinned={pins.includes(t.slug)} onTogglePin={togglePin} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center py-16"
              >
                <p className="text-muted-foreground">
                  No tools found for{' '}
                  <span className="font-mono text-foreground/80">&ldquo;{query}&rdquo;</span>
                  &nbsp;&mdash; suggest one?
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

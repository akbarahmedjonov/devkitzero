import { useMemo, useCallback, useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, Pin } from 'lucide-react'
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

export default function QuickSearch({ open, onClose }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [pins] = useState(() => loadPins())
  const listRef = useRef(null)
  const itemRefs = useRef({})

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

  useEffect(() => {
    const el = itemRefs.current[selectedIndex]
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [selectedIndex])

  const launch = useCallback((slug) => {
    navigate(`/tools/${slug}`)
    onClose()
  }, [navigate, onClose])

  const handleQueryChange = useCallback((e) => {
    setQuery(e.target.value)
    setSelectedIndex(0)
  }, [])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(i => Math.min(i + 1, filtered.length - 1))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(i => Math.max(i - 1, 0))
      return
    }
    if (e.key === 'Enter' && filtered[selectedIndex]) {
      launch(filtered[selectedIndex].slug)
    }
  }, [filtered, selectedIndex, onClose, launch])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-background/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg mx-3 rounded-xl border border-border/50 bg-card shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-input px-4">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={handleQueryChange}
            onKeyDown={handleKeyDown}
            placeholder="Search tools..."
            className="flex-1 h-12 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:outline-none"
          />
          <button
            onClick={onClose}
            className="flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div ref={listRef} className="max-h-80 overflow-y-auto p-2">
          {filtered.length > 0 ? (
            filtered.map((tool, i) => (
              <button
                key={tool.slug}
                ref={el => { itemRefs.current[i] = el }}
                onClick={() => launch(tool.slug)}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  i === selectedIndex
                    ? 'bg-accent text-accent-foreground'
                    : 'text-foreground hover:bg-accent/50'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-xs font-mono font-bold shrink-0">
                  {tool.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{tool.name}</span>
                    {pins.includes(tool.slug) && (
                      <Pin className="h-3 w-3 text-primary shrink-0 fill-primary" />
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{tool.description}</div>
                </div>
              </button>
            ))
          ) : (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No tools found for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
        <div className="border-t border-input px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground">
          <span><kbd className="rounded border border-input px-1.5 py-0.5 font-sans">↑↓</kbd> Navigate</span>
          <span><kbd className="rounded border border-input px-1.5 py-0.5 font-sans">↵</kbd> Open</span>
          <span><kbd className="rounded border border-input px-1.5 py-0.5 font-sans">Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  )
}

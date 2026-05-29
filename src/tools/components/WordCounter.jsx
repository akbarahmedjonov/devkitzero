import { useState, useMemo } from 'react'
import { Hash, Type, AlignLeft, Clock, Trash2 } from 'lucide-react'

function countStats(text) {
  const charsWithSpaces = text.length
  const charsWithoutSpaces = text.replace(/\s/g, '').length
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const sentences = text ? text.split(/[.!?]+/).filter(s => s.trim()).length : 0
  const paragraphs = text ? text.split(/\n\s*\n/).filter(p => p.trim()).length : 0
  const readingTime = words / 200
  const speakingTime = words / 130
  return { charsWithSpaces, charsWithoutSpaces, words, sentences, paragraphs, readingTime, speakingTime }
}

function fmtTime(minutes) {
  if (minutes < 1) return '< 1 min'
  const m = Math.round(minutes)
  if (m < 60) return `${m} min${m !== 1 ? 's' : ''}`
  const h = Math.floor(m / 60)
  const rem = m % 60
  return rem ? `${h}h ${rem}m` : `${h}h`
}

const stats = [
  { key: 'charsWithSpaces', label: 'Characters (with spaces)', icon: Hash },
  { key: 'charsWithoutSpaces', label: 'Characters (no spaces)', icon: Type },
  { key: 'words', label: 'Words', icon: AlignLeft },
  { key: 'sentences', label: 'Sentences', icon: AlignLeft },
  { key: 'paragraphs', label: 'Paragraphs', icon: AlignLeft },
  { key: 'readingTime', label: 'Reading time', icon: Clock, format: fmtTime },
  { key: 'speakingTime', label: 'Speaking time', icon: Clock, format: fmtTime },
]

export default function WordCounter() {
  const [text, setText] = useState('')

  const counts = useMemo(() => countStats(text), [text])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Hash className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">Word & Character Counter</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Count words, characters, sentences, paragraphs, and estimated reading time.
      </p>

      <div className="relative mb-6">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Paste or type your text here..."
          className="w-full h-44 rounded-lg border border-input bg-card p-4 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
          spellCheck={false}
        />
        {text && (
          <button
            onClick={() => setText('')}
            className="absolute top-2 right-2 flex items-center gap-1 rounded-lg border border-input bg-background/30 px-2.5 py-1 text-xs font-mono text-muted-foreground transition-colors hover:text-foreground"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {stats.map(s => {
          const Icon = s.icon
          const value = s.format ? s.format(counts[s.key]) : counts[s.key]
          return (
            <div key={s.key} className="rounded-lg border border-input bg-card p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Icon className="h-4 w-4" />
                <span className="text-xs font-mono">{s.label}</span>
              </div>
              <div className="text-2xl font-mono font-bold tracking-tight">{value}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useState, useMemo, useCallback } from 'react'
import { Split, Trash2 } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

function diffLines(orig, modified) {
  const a = orig.split('\n')
  const b = modified.split('\n')
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1])
    }
  }
  const result = []
  let i = m, j = n
  const stack = []
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      stack.push({ type: 'unchanged', line: a[i - 1] })
      i--; j--
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      stack.push({ type: 'added', line: b[j - 1] })
      j--
    } else {
      stack.push({ type: 'removed', line: a[i - 1] })
      i--
    }
  }
  while (stack.length) result.push(stack.pop())
  return result
}

export default function DiffChecker() {
  const [original, setOriginal] = useState('')
  const [modified, setModified] = useState('')
  const [compared, setCompared] = useState(false)

  const diff = useMemo(() => {
    if (!compared) return []
    return diffLines(original, modified)
  }, [original, modified, compared])

  const added = diff.filter(d => d.type === 'added').length
  const removed = diff.filter(d => d.type === 'removed').length

  const handleCompare = useCallback(() => {
    setCompared(true)
  }, [])

  const handleClear = useCallback(() => {
    setOriginal('')
    setModified('')
    setCompared(false)
  }, [])

  const diffText = diff.map(d => {
    if (d.type === 'added') return `+ ${d.line}`
    if (d.type === 'removed') return `- ${d.line}`
    return `  ${d.line}`
  }).join('\n')

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Split className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">Diff Checker</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Compare two texts and see what changed, line by line.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="text-xs font-mono text-muted-foreground mb-1.5 block">Original</label>
          <textarea
            value={original}
            onChange={e => { setOriginal(e.target.value); setCompared(false) }}
            placeholder="Paste original text..."
            className="w-full h-40 rounded-lg border border-input bg-card p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            spellCheck={false}
          />
        </div>
        <div>
          <label className="text-xs font-mono text-muted-foreground mb-1.5 block">Modified</label>
          <textarea
            value={modified}
            onChange={e => { setModified(e.target.value); setCompared(false) }}
            placeholder="Paste modified text..."
            className="w-full h-40 rounded-lg border border-input bg-card p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={handleCompare}
          className="rounded-lg bg-foreground px-5 py-2 text-xs font-mono font-medium text-background transition-opacity hover:opacity-90"
        >
          Compare
        </button>
        <button
          onClick={handleClear}
          className="flex items-center gap-1.5 rounded-lg border border-input px-4 py-2 text-xs font-mono text-muted-foreground transition-colors hover:text-foreground"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {compared && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-green-500">+{added} added</span>
              <span className="text-red-500">-{removed} removed</span>
              <span className="text-muted-foreground">{diff.length - added - removed} unchanged</span>
            </div>
            {diffText && <CopyButton value={diffText} />}
          </div>
          <div className="rounded-lg border border-input bg-card overflow-hidden">
            {diff.map((d, i) => (
              <div
                key={i}
                className={`flex font-mono text-sm leading-relaxed px-4 py-0.5 ${
                  d.type === 'added'
                    ? 'bg-green-500/10 text-green-500'
                    : d.type === 'removed'
                    ? 'bg-red-500/10 text-red-500'
                    : 'text-foreground'
                }`}
              >
                <span className="w-5 shrink-0 select-none text-muted-foreground/50">
                  {d.type === 'added' ? '+' : d.type === 'removed' ? '-' : ' '}
                </span>
                <span className="whitespace-pre-wrap break-all">{d.line}</span>
              </div>
            ))}
            {diff.length === 0 && (
              <div className="px-4 py-8 text-center text-sm font-mono text-muted-foreground">
                No differences found — the texts are identical.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

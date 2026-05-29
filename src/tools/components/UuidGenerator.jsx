import { useState, useCallback } from 'react'
import { Fingerprint } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

function generateUUID() {
  return crypto.randomUUID()
}

export default function UuidGenerator() {
  const [uuid, setUuid] = useState(generateUUID)
  const [count, setCount] = useState(10)
  const [bulk, setBulk] = useState('')

  const generateNew = useCallback(() => {
    setUuid(generateUUID())
  }, [])

  const generateBulk = useCallback(() => {
    const n = Math.max(1, Math.min(100, count || 1))
    const uuids = Array.from({ length: n }, () => generateUUID())
    setBulk(uuids.join('\n'))
  }, [count])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Fingerprint className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">UUID Generator</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Generate random UUID v4 identifiers for your projects.
      </p>

      <div className="rounded-lg border border-input bg-card p-6 text-center mb-8">
        <div className="font-mono text-lg sm:text-xl md:text-2xl tracking-wider break-all select-all">
          {uuid}
        </div>
        <div className="flex items-center justify-center gap-3 mt-4">
          <button
            onClick={generateNew}
            className="rounded-lg bg-foreground px-4 py-2 text-xs font-mono font-medium text-background transition-opacity hover:opacity-90"
          >
            Generate New
          </button>
          <CopyButton value={uuid} />
        </div>
      </div>

      <div className="rounded-lg border border-input bg-card p-4 sm:p-6">
        <h3 className="text-sm font-mono font-medium mb-3">Bulk Generate</h3>
        <div className="flex items-center gap-3 mb-4">
          <label className="text-xs font-mono text-muted-foreground whitespace-nowrap">
            Number of UUIDs (1–100):
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={e => setCount(parseInt(e.target.value) || 1)}
            className="w-20 rounded-lg border border-input bg-background/30 px-3 py-1.5 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            onClick={generateBulk}
            className="rounded-lg bg-foreground px-4 py-1.5 text-xs font-mono font-medium text-background transition-opacity hover:opacity-90"
          >
            Generate Bulk
          </button>
        </div>
        <textarea
          value={bulk}
            readOnly
          className="w-full h-48 rounded-lg border border-input bg-background/30 p-3 font-mono text-xs text-foreground resize-none cursor-default"
          placeholder="Bulk-generated UUIDs will appear here..."
          spellCheck={false}
        />
        {bulk && (
          <div className="mt-2 flex justify-end">
            <CopyButton value={bulk} label="Copy All" />
          </div>
        )}
      </div>
    </div>
  )
}

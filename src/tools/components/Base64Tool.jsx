import { useState, useMemo } from 'react'
import { FileCode } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

const tabs = ['Encode', 'Decode']

export default function Base64Tool() {
  const [tab, setTab] = useState('Encode')
  const [input, setInput] = useState('')

  const output = useMemo(() => {
    if (!input) return { value: '', error: false }
    try {
      if (tab === 'Encode') {
        return { value: btoa(input), error: false }
      } else {
        return { value: atob(input), error: false }
      }
    } catch {
      return { value: '', error: true }
    }
  }, [input, tab])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <FileCode className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">Base64 Encoder / Decoder</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Encode text to Base64 or decode Base64 back to readable text.
      </p>

      <div className="flex gap-1 mb-4">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setInput('') }}
            className={`px-4 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors ${
              tab === t
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground border border-input'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-mono text-muted-foreground mb-1.5 block">
            {tab === 'Encode' ? 'Text to encode' : 'Base64 to decode'}
          </label>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={tab === 'Encode' ? 'Enter text to encode...' : 'Enter Base64 string...'}
            className={`w-full h-36 rounded-lg border bg-card p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none ${
              tab === 'Decode' && output.error ? 'border-red-500' : 'border-input'
            }`}
            spellCheck={false}
          />
          {tab === 'Decode' && output.error && (
            <p className="mt-1.5 text-xs font-mono text-red-500">Invalid Base64 string</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-mono text-muted-foreground">
              {tab === 'Encode' ? 'Base64 output' : 'Decoded text'}
            </label>
            {output.value && <CopyButton value={output.value} />}
          </div>
          <textarea
            value={output.value}
            readOnly
            className="w-full h-36 rounded-lg border border-input bg-card p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 resize-none cursor-default"
            placeholder={tab === 'Encode' ? 'Base64 output will appear here...' : 'Decoded text will appear here...'}
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
}

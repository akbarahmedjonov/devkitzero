import { useState, useMemo } from 'react'
import { Code } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

const tabs = ['Encode', 'Decode']

function encodeEntities(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function decodeEntities(str) {
  const textarea = document.createElement('textarea')
  textarea.innerHTML = str
  return textarea.value
}

export default function HtmlEntityTool() {
  const [tab, setTab] = useState('Encode')
  const [input, setInput] = useState('')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      return tab === 'Encode' ? encodeEntities(input) : decodeEntities(input)
    } catch {
      return ''
    }
  }, [input, tab])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Code className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">HTML Entity Encoder / Decoder</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Encode special characters to HTML entities or decode them back to plain text.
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
            {tab === 'Encode' ? 'Text to encode' : 'HTML entities to decode'}
          </label>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={tab === 'Encode' ? 'Enter text containing < > & ...' : 'Enter HTML entities like &amp; &lt; ...'}
            className={`w-full h-36 rounded-lg border border-input bg-card p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none`}
            spellCheck={false}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
          <span>Input: {input.length} chars</span>
          <span>Output: {output.length} chars</span>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-mono text-muted-foreground">
              {tab === 'Encode' ? 'Encoded output' : 'Decoded text'}
            </label>
            {output && <CopyButton value={output} />}
          </div>
          <textarea
            value={output}
            readOnly
            className="w-full h-36 rounded-lg border border-input bg-card p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 resize-none cursor-default"
            placeholder="Output will appear here..."
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
}

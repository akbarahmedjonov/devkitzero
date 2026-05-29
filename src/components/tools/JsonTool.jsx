import { useState, useMemo, useCallback } from 'react'
import { Braces, Clipboard, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

function countKeys(obj) {
  if (typeof obj !== 'object' || obj === null) return 0
  let count = 0
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      count++
      count += countKeys(obj[key])
    }
  }
  return count
}

function getLineCol(str, pos) {
  const before = str.substring(0, pos)
  const lines = before.split('\n')
  return { line: lines.length, col: lines[lines.length - 1].length + 1 }
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  return (bytes / 1024).toFixed(1) + ' kb'
}

function formatError(raw, message) {
  const posMatch = message.match(/position\s+(\d+)/)
  if (!posMatch) return message
  const pos = parseInt(posMatch[1], 10)
  const { line, col } = getLineCol(raw, pos)
  return message.replace(/position\s+\d+/, `line ${line}, col ${col}`)
}

function syntaxHighlight(json) {
  const escaped = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const re = /("(?:[^"\\]|\\.)*")|(\b(?:true|false|null)\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\]:,])/g
  let result = ''
  let lastIndex = 0
  let m
  while ((m = re.exec(escaped)) !== null) {
    result += escaped.slice(lastIndex, m.index)
    if (m[1]) {
      const rest = escaped.slice(m.index + m[1].length).replace(/^\s*/, '')
      if (rest[0] === ':') {
        result += `<span style="color:#7fc8ff">${m[1]}</span>`
      } else {
        result += `<span style="color:#4dff91">${m[1]}</span>`
      }
    } else if (m[2]) {
      result += `<span style="color:#f5a623">${m[2]}</span>`
    } else if (m[3]) {
      result += `<span style="color:#f5a623">${m[3]}</span>`
    } else if (m[4]) {
      result += `<span style="color:#666">${m[4]}</span>`
    }
    lastIndex = m.index + m[0].length
  }
  result += escaped.slice(lastIndex)
  return result
}

export default function JsonTool() {
  const [raw, setRaw] = useState('')
  const [action, setAction] = useState('format')
  const [copied, setCopied] = useState(false)

  const parsed = useMemo(() => {
    if (!raw.trim()) return { result: null, error: null }
    try {
      return { result: JSON.parse(raw), error: null }
    } catch (e) {
      return { result: null, error: formatError(raw, e.message) }
    }
  }, [raw])

  const output = useMemo(() => {
    if (!parsed.result) return ''
    try {
      const json = action === 'format'
        ? JSON.stringify(parsed.result, null, 2)
        : JSON.stringify(parsed.result)
      return syntaxHighlight(json)
    } catch {
      return ''
    }
  }, [parsed.result, action])

  const status = !raw.trim()
    ? { label: 'Empty', color: '#666' }
    : parsed.error
    ? { label: 'Invalid JSON', color: '#ff4d4d' }
    : { label: 'Valid JSON', color: '#4dff91' }

  const stats = useMemo(() => {
    if (!raw.trim()) return null
    const lines = raw.split('\n').length
    const bytes = new TextEncoder().encode(raw).length
    const size = formatSize(bytes)
    const keys = parsed.result ? countKeys(parsed.result) : 0
    return { lines, keys, size }
  }, [raw, parsed.result])

  const handleCopy = useCallback(async () => {
    if (!output) return
    const plain = action === 'format'
      ? JSON.stringify(parsed.result, null, 2)
      : JSON.stringify(parsed.result)
    await navigator.clipboard.writeText(plain)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [output, action, parsed.result])

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl font-mono">
          <Braces className="h-5 w-5" style={{ color: '#7fc8ff' }} />
          JSON Formatter & Validator
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-mono text-[#666]">Raw JSON</label>
            <span
              className="inline-block px-2 py-0.5 rounded-full text-xs font-mono border"
              style={{ color: status.color, borderColor: `${status.color}33`, backgroundColor: `${status.color}0d` }}
            >
              {status.label}
            </span>
          </div>
          <textarea
            value={raw}
            onChange={e => setRaw(e.target.value)}
            placeholder="Paste your JSON here..."
            className="w-full h-40 rounded-lg border border-[#222] bg-[#111] p-3 font-mono text-sm text-white placeholder-[#444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 resize-none"
            spellCheck={false}
          />
          {parsed.error && (
            <p className="mt-1.5 text-xs font-mono" style={{ color: '#ff4d4d' }}>{parsed.error}</p>
          )}
        </div>

        {stats && (
          <div className="flex gap-4 text-xs font-mono text-[#444]">
            <span>Lines: <span style={{ color: '#7fc8ff' }}>{stats.lines}</span></span>
            <span>Keys: <span style={{ color: '#7fc8ff' }}>{stats.keys}</span></span>
            <span>Size: <span style={{ color: '#7fc8ff' }}>{stats.size}</span></span>
          </div>
        )}

        {raw.trim() && !parsed.error && (
          <div className="flex gap-1.5">
            {['format', 'minify'].map(a => (
              <button
                key={a}
                onClick={() => setAction(a)}
                className={`px-3 py-1 rounded text-xs font-mono border transition-colors ${
                  action === a
                    ? 'bg-white text-black border-white'
                    : 'bg-transparent text-[#666] border-[#222] hover:text-white hover:border-[#444]'
                }`}
              >
                {a === 'format' ? 'Format' : 'Minify'}
              </button>
            ))}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-mono text-[#666]">Output</label>
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
              disabled={!output}
              className="h-7 w-7"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Clipboard className="h-3.5 w-3.5" />}
            </Button>
          </div>
          <div
            className="w-full h-40 rounded-lg border border-[#222] bg-[#111] p-3 font-mono text-sm overflow-auto whitespace-pre-wrap cursor-default leading-relaxed"
            dangerouslySetInnerHTML={{ __html: output || '<span style="color:#444">Formatted or minified JSON will appear here...</span>' }}
          />
        </div>
      </CardContent>
    </Card>
  )
}

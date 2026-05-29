import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

const FLAGS = ['g', 'i', 'm', 's']

function findAll(pattern, flags, text) {
  const re = new RegExp(pattern, flags)
  const matches = []
  let m
  while ((m = re.exec(text)) !== null) {
    const groups = []
    for (let i = 1; i < m.length; i++) groups.push(m[i])
    matches.push({ full: m[0], index: m.index, groups })
    if (!re.global) break
  }
  return matches
}

function buildSegments(text, matches) {
  const segs = []
  let last = 0
  for (const m of matches) {
    if (m.index > last) segs.push({ text: text.slice(last, m.index), highlight: false })
    segs.push({ text: m.full, highlight: true })
    last = m.index + m.full.length
  }
  if (last < text.length) segs.push({ text: text.slice(last), highlight: false })
  return segs
}

export default function RegexTester() {
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false })
  const [testString, setTestString] = useState('')

  const flagString = useMemo(() => FLAGS.filter(f => flags[f]).join(''), [flags])

  const { matches, error } = useMemo(() => {
    if (!pattern.trim()) return { matches: [], error: null }
    try {
      return { matches: findAll(pattern, flagString, testString), error: null }
    } catch {
      return { matches: [], error: true }
    }
  }, [pattern, flagString, testString])

  const segments = useMemo(() => {
    if (!testString || error || matches.length === 0) return []
    return buildSegments(testString, matches)
  }, [testString, matches, error])

  const showOverlay = testString && !error

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl font-mono">
          <Search className="h-5 w-5 text-primary" />
          Regex Tester
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        <div className="flex gap-3 items-start">
          <div className="flex-1">
            <label className="text-sm font-mono text-[#666] mb-1.5 block">Regex pattern</label>
            <Input
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="^\d{3}-\d{4}$"
              className="font-mono bg-[#111] border-[#222] text-white placeholder-[#444]"
            />
            {error && (
              <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-xs font-mono text-red-400 bg-red-500/10 border border-red-500/30">
                Invalid pattern
              </span>
            )}
          </div>
          <div>
            <label className="text-sm font-mono text-[#666] mb-1.5 block invisible">Flags</label>
            <div className="flex gap-1.5">
              {FLAGS.map(f => (
                <button
                  key={f}
                  onClick={() => setFlags(p => ({ ...p, [f]: !p[f] }))}
                  className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                    flags[f]
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent text-[#666] border-[#222] hover:text-white hover:border-[#444]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="text-sm font-mono text-[#666] mb-1.5 block">Test string</label>
          <div className="relative">
            <textarea
              value={testString}
              onChange={e => setTestString(e.target.value)}
              placeholder="Paste your text here"
              className={`relative w-full h-36 rounded-lg border border-[#222] bg-[#111] p-3 font-mono text-sm caret-white placeholder-[#444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 resize-none ${
                showOverlay ? 'text-transparent' : 'text-white'
              }`}
              spellCheck={false}
            />
            {showOverlay && (
              <div className="absolute inset-0 p-3 pointer-events-none overflow-hidden rounded-lg">
                <div className="font-mono text-sm text-white whitespace-pre-wrap">
                  {matches.length > 0
                    ? segments.map((s, i) => (
                        <span
                          key={i}
                          className={s.highlight ? 'bg-white/10 border-b border-white/40' : ''}
                        >
                          {s.text}
                        </span>
                      ))
                    : testString}
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="text-sm font-mono text-[#666] mb-1.5 block">Matches</label>
          {!testString || error ? null : matches.length === 0 ? (
            <p className="text-sm font-mono text-[#444]">No matches found</p>
          ) : (
            <div className="space-y-2">
              {matches.map((m, i) => (
                <div key={i} className="rounded-lg border border-[#222] bg-[#111] p-3">
                  <div className="font-mono text-sm text-white">
                    <span className="text-[#666]">#{i + 1}</span>
                    <span className="text-[#444] mx-2">&middot;</span>
                    index <span className="text-[#666]">{m.index}</span>
                  </div>
                  <div className="font-mono text-sm text-white/90 mt-1 break-all">
                    &ldquo;{m.full}&rdquo;
                  </div>
                  {m.groups.some(g => g !== undefined) && (
                    <div className="mt-2 space-y-0.5">
                      {m.groups.map((g, j) => (
                        <div key={j} className="font-mono text-xs text-[#666]">
                          Group {j + 1}:{' '}
                          <span className="text-white/70">
                            {g !== null && g !== undefined
                              ? `"${g}"`
                              : <span className="text-[#444]">null</span>}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

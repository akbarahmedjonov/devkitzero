import { useState, useMemo, useCallback } from 'react'
import { Palette, Clipboard, Check, Sun, Moon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

function hexToHsl(hex) {
  let r = 0, g = 0, b = 0
  const h = hex.replace('#', '')
  if (h.length === 3) {
    r = parseInt(h[0] + h[0], 16) / 255
    g = parseInt(h[1] + h[1], 16) / 255
    b = parseInt(h[2] + h[2], 16) / 255
  } else {
    r = parseInt(h.substring(0, 2), 16) / 255
    g = parseInt(h.substring(2, 4), 16) / 255
    b = parseInt(h.substring(4, 6), 16) / 255
  }
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h$ = 0, s, l = (max + min) / 2
  if (max === min) {
    h$ = s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h$ = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h$ = ((b - r) / d + 2) / 6; break
      case b: h$ = ((r - g) / d + 4) / 6; break
    }
  }
  return `${Math.round(h$ * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

const STATUS_COLORS = {
  Active: '#4dff91',
  Review: '#f5a623',
  Draft: '#666',
}

const tableData = [
  { project: 'Devkit Zero', status: 'Active', role: 'Owner' },
  { project: 'Portfolio', status: 'Review', role: 'Editor' },
  { project: 'Blog', status: 'Draft', role: 'Viewer' },
]

export default function UiGenerator() {
  const [accent, setAccent] = useState('#6366f1')
  const [copied, setCopied] = useState(false)
  const [theme, setTheme] = useState('dark')

  const accentHsl = useMemo(() => hexToHsl(accent), [accent])

  const palette = useMemo(() => {
    const [h, s] = accentHsl.split(' ').slice(0, 2)
    return `
--primary: ${h} ${s} 50%;
--primary-foreground: 0 0% 100%;
--accent: ${h} ${s} 50%;
--accent-foreground: 0 0% 100%;
--ring: ${h} ${s} 50%;`.trim()
  }, [accentHsl])

  const cssVars = useMemo(() => `:root {
${palette}
}

.dark {
${palette}
}`, [palette])

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(cssVars)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [cssVars])

  const previewStyle = useMemo(() => ({
    '--preview-primary': accent,
    '--preview-primary-hsl': accentHsl,
  }), [accent, accentHsl])

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl"><Palette className="h-5 w-5" style={{ color: accent }} /> UI Kit Generator</CardTitle>
        <CardDescription>Pick an accent color to see a live themed UI preview</CardDescription>
      </CardHeader>
      <CardContent className="px-0 space-y-6">
        {/* Color picker + output */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 space-y-1">
            <label className="text-xs text-muted-foreground">Accent color</label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="h-9 w-9 rounded border border-input cursor-pointer bg-transparent p-0.5"
              />
              <span className="font-mono text-xs text-muted-foreground">{accent}</span>
            </div>
          </div>
          <div className="flex-1 space-y-1">
            <label className="text-xs text-muted-foreground">Preview theme</label>
            <div className="flex gap-2">
              <Button
                variant={theme === 'dark' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('dark')}
                className="gap-1"
              >
                <Moon className="h-3.5 w-3.5" /> Dark
              </Button>
              <Button
                variant={theme === 'light' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('light')}
                className="gap-1"
              >
                <Sun className="h-3.5 w-3.5" /> Light
              </Button>
            </div>
          </div>
        </div>

        {/* Live UI preview */}
        <div
          className="rounded-xl border overflow-hidden transition-colors"
          style={{
            background: theme === 'dark' ? '#0c0c0f' : '#ffffff',
            color: theme === 'dark' ? '#fafafa' : '#09090b',
          }}
        >
          <div className="p-4 sm:p-6 space-y-6">
            {/* Card row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Total Users', value: '2,431' },
                { label: 'Revenue', value: '$12.4k' },
                { label: 'Active Now', value: '142' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border p-3 sm:p-4"
                  style={{
                    background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                  }}
                >
                  <div className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>{s.label}</div>
                  <div className="text-lg sm:text-xl font-bold mt-1">{s.value}</div>
                </div>
              ))}
            </div>

            {/* Feature card */}
            <div
              className="rounded-xl border overflow-hidden"
              style={{ borderColor: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}
            >
              <div className="p-4 sm:p-5 space-y-3" style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">Premium Plan</h3>
                    <p className="text-xs mt-0.5" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>Everything you need to scale</p>
                  </div>
                  <Badge style={{ background: accent, color: '#fff', border: 'none' }}>Popular</Badge>
                </div>
                <div className="text-2xl font-bold">$29<span className="text-sm font-normal" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>/mo</span></div>
                <div className="flex gap-2">
                  <button
                    className="flex-1 h-8 rounded-md text-xs font-medium px-3 transition-opacity hover:opacity-90"
                    style={{ background: accent, color: '#fff', border: 'none' }}
                  >
                    Subscribe
                  </button>
                  <button
                    className="h-8 rounded-md text-xs font-medium px-3 border transition-opacity hover:opacity-80"
                    style={{
                      borderColor: '#7fc8ff',
                      color: '#7fc8ff',
                      background: 'transparent',
                    }}
                  >
                    Details
                  </button>
                  <button
                    className="h-8 rounded-md text-xs font-medium px-3 transition-opacity hover:opacity-90"
                    style={{
                      background: '#ff4d4d',
                      color: '#fff',
                      border: 'none',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div>
              <h4 className="text-xs font-medium mb-2" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>Projects</h4>
              <div className="rounded-lg border overflow-hidden" style={{ borderColor: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}>
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                      {['Project', 'Status', 'Role'].map((h) => (
                        <th key={h} className="text-left font-medium px-3 py-2" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map((row) => (
                      <tr key={row.project} className="border-t" style={{ borderColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}>
                        <td className="px-3 py-2 font-medium">{row.project}</td>
                        <td className="px-3 py-2">
                          <span
                            className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] sm:text-xs font-medium"
                            style={{
                              color: STATUS_COLORS[row.status],
                              backgroundColor: `${STATUS_COLORS[row.status]}15`,
                            }}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-3 py-2" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)' }}>{row.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Input + Buttons row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full h-9 rounded-md border px-3 text-xs sm:text-sm bg-transparent outline-none focus:ring-2 transition-shadow"
                  style={{
                    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)',
                    '--tw-ring-color': accent,
                  }}
                  readOnly
                />
              </div>
              <button
                className="h-9 rounded-md text-xs sm:text-sm font-medium px-4 transition-opacity hover:opacity-90"
                style={{ background: accent, color: '#fff', border: 'none' }}
              >
                Subscribe
              </button>
              <button
                className="h-9 rounded-md text-xs sm:text-sm font-medium px-4 border transition-opacity hover:opacity-80"
                style={{
                  borderColor: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)',
                  color: theme === 'dark' ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.8)',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        {/* CSS output */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">CSS Variables</span>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <pre
            className="rounded-lg border bg-card/30 p-3 sm:p-4 text-[10px] sm:text-xs font-mono text-muted-foreground whitespace-pre-wrap overflow-x-auto"
          >{cssVars}</pre>
        </div>
      </CardContent>
    </Card>
  )
}

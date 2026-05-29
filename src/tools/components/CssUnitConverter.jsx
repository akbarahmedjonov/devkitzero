import { useState, useMemo } from 'react'
import { Ruler } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

const UNITS = ['px', 'rem', 'em', 'vh', 'vw', 'pt', 'cm', 'mm']

function convert(value, fromUnit, baseFontSize, vw, vh) {
  const pxPerPt = 1.333
  const pxPerCm = 37.795
  const pxPerMm = 3.7795

  let px
  switch (fromUnit) {
    case 'px': px = value; break
    case 'rem': px = value * baseFontSize; break
    case 'em': px = value * baseFontSize; break
    case 'vh': px = (value * vh) / 100; break
    case 'vw': px = (value * vw) / 100; break
    case 'pt': px = value * pxPerPt; break
    case 'cm': px = value * pxPerCm; break
    case 'mm': px = value * pxPerMm; break
    default: px = value
  }

  const results = {}
  for (const unit of UNITS) {
    if (unit === fromUnit) { results[unit] = value; continue }
    let v
    switch (unit) {
      case 'px': v = px; break
      case 'rem': v = px / baseFontSize; break
      case 'em': v = px / baseFontSize; break
      case 'vh': v = (px / vh) * 100; break
      case 'vw': v = (px / vw) * 100; break
      case 'pt': v = px / pxPerPt; break
      case 'cm': v = px / pxPerCm; break
      case 'mm': v = px / pxPerMm; break
    }
    results[unit] = v
  }
  return results
}

function fmt(n) {
  if (Number.isInteger(n)) return n.toString()
  const s = n.toFixed(4)
  return parseFloat(s).toString()
}

export default function CssUnitConverter() {
  const [value, setValue] = useState('16')
  const [fromUnit, setFromUnit] = useState('px')
  const [baseFontSize, setBaseFontSize] = useState(16)
  const [viewportW, setViewportW] = useState(1440)
  const [viewportH, setViewportH] = useState(900)

  const numValue = parseFloat(value) || 0

  const conversions = useMemo(() => {
    if (!value) return {}
    return convert(numValue, fromUnit, baseFontSize, viewportW, viewportH)
  }, [numValue, fromUnit, baseFontSize, viewportW, viewportH, value])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Ruler className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">CSS Unit Converter</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Convert between CSS units: px, rem, em, vh, vw, pt, cm, mm.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-xs font-mono text-muted-foreground mb-1.5 block">Value</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={value}
              onChange={e => setValue(e.target.value)}
              className="flex-1 rounded-lg border border-input bg-card px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <select
              value={fromUnit}
              onChange={e => setFromUnit(e.target.value)}
              className="w-20 rounded-lg border border-input bg-card px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
        <div className="space-y-2">
          <div>
            <label className="text-xs font-mono text-muted-foreground mb-1 block">
              Base font size ({baseFontSize}px)
            </label>
            <input
              type="range"
              min={8}
              max={32}
              value={baseFontSize}
              onChange={e => setBaseFontSize(parseInt(e.target.value))}
              className="w-full accent-foreground"
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs font-mono text-muted-foreground mb-1 block">
                Viewport width ({viewportW}px)
              </label>
              <input
                type="number"
                value={viewportW}
                onChange={e => setViewportW(parseInt(e.target.value) || 1440)}
                className="w-full rounded-lg border border-input bg-card px-3 py-1.5 text-xs font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-mono text-muted-foreground mb-1 block">
                Viewport height ({viewportH}px)
              </label>
              <input
                type="number"
                value={viewportH}
                onChange={e => setViewportH(parseInt(e.target.value) || 900)}
                className="w-full rounded-lg border border-input bg-card px-3 py-1.5 text-xs font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-input bg-card overflow-hidden">
        <table className="w-full text-sm font-mono">
          <thead>
            <tr className="border-b border-input bg-muted/50">
              <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Unit</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Value</th>
              <th className="text-right px-4 py-2.5 w-16"></th>
            </tr>
          </thead>
          <tbody>
            {UNITS.map(unit => {
              const val = conversions[unit]
              const display = val !== undefined ? fmt(val) : '-'
              return (
                <tr key={unit} className="border-b border-input/50 last:border-0">
                  <td className="px-4 py-2.5 text-muted-foreground">{unit}</td>
                  <td className={`px-4 py-2.5 font-medium ${unit === fromUnit ? 'text-primary' : ''}`}>
                    {display}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {val !== undefined && (
                      <CopyButton value={`${fmt(val)}${unit}`} />
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

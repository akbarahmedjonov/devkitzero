import { useState, useMemo } from 'react'
import { Timer, Info } from 'lucide-react'

const FIELD_NAMES = ['Minute', 'Hour', 'Day of Month', 'Month', 'Day of Week']

function parseField(field, min, max) {
  if (field === '*') return { type: 'every' }
  if (field.includes('/')) {
    const [range, step] = field.split('/')
    const s = parseInt(step)
    if (range === '*') return { type: 'everyN', step: s, values: Array.from({ length: Math.floor((max - min + 1) / s) }, (_, i) => min + i * s) }
    const [rMin, rMax] = range.split('-').map(Number)
    const vals = []
    for (let i = rMin; i <= rMax; i += s) vals.push(i)
    return { type: 'rangeStep', step: s, values: vals }
  }
  if (field.includes(',')) {
    return { type: 'list', values: field.split(',').map(Number) }
  }
  if (field.includes('-')) {
    const [a, b] = field.split('-').map(Number)
    const vals = []
    for (let i = a; i <= b; i++) vals.push(i)
    return { type: 'range', values: vals }
  }
  const n = parseInt(field)
  if (!isNaN(n)) return { type: 'exact', values: [n] }
  return { type: 'invalid' }
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function describeField(field, min, max, label) {
  if (field.type === 'every') return `every ${label.toLowerCase()}`
  if (field.type === 'everyN') return `every ${field.step} ${label.toLowerCase()}(s)`
  if (field.type === 'exact') {
    if (label === 'Month') return MONTH_NAMES[field.values[0] - 1]
    if (label === 'Day of Week') return DAY_NAMES[field.values[0]]
    return field.values[0].toString()
  }
  if (field.type === 'range') {
    if (label === 'Month') return `${MONTH_NAMES[field.values[0] - 1]}-${MONTH_NAMES[field.values[field.values.length - 1] - 1]}`
    if (label === 'Day of Week') return `${DAY_NAMES[field.values[0]]}-${DAY_NAMES[field.values[field.values.length - 1]]}`
    return `${field.values[0]}-${field.values[field.values.length - 1]}`
  }
  if (field.type === 'list') {
    if (label === 'Month') return field.values.map(v => MONTH_NAMES[v - 1]).join(', ')
    if (label === 'Day of Week') return field.values.map(v => DAY_NAMES[v]).join(', ')
    return field.values.join(', ')
  }
  return '?'
}

function buildDescription(parsed, raw) {
  if (raw.split(/\s+/).length !== 5) return ''
  const [minute, hour, dom, month, dow] = parsed
  if (parsed.some(p => p.type === 'invalid')) return ''

  const minDesc = describeField(minute, 0, 59, 'Minute')
  const hourDesc = describeField(hour, 0, 23, 'Hour')
  const domDesc = describeField(dom, 1, 31, 'Day of Month')
  const monthDesc = describeField(month, 1, 12, 'Month')
  const dowDesc = describeField(dow, 0, 6, 'Day of Week')

  if (minute.type === 'every' && hour.type === 'every' && dom.type === 'every' && month.type === 'every' && dow.type === 'every') {
    return 'Every minute'
  }
  if (hour.type === 'every' && dom.type === 'every' && month.type === 'every' && dow.type === 'every') {
    if (minute.type === 'everyN') return `Every ${minute.step} minutes`
    if (minute.type === 'exact') return `At minute ${minute.values[0]} every hour`
    return `At minute ${minDesc} every hour`
  }
  if (dom.type === 'every' && month.type === 'every' && dow.type === 'every') {
    if (hour.type === 'everyN') return `Every ${hour.step} hours at minute ${minDesc}`
    if (minute.type === 'exact' && hour.type === 'exact') {
      const t = `${hour.values[0].toString().padStart(2, '0')}:${minute.values[0].toString().padStart(2, '0')}`
      return `At ${t} every day`
    }
    return `At ${hourDesc}:${minDesc} every day`
  }
  if (minute.type === 'exact' && hour.type === 'exact') {
    const t = `${hour.values[0].toString().padStart(2, '0')}:${minute.values[0].toString().padStart(2, '0')}`
    if (dom.type === 'every' && month.type === 'every' && dow.type !== 'every') {
      return `At ${t} on ${dowDesc}`
    }
    if (dow.type === 'every' && dom.type !== 'every' && month.type === 'every') {
      return `At ${t} on day ${domDesc} of the month`
    }
    if (month.type !== 'every') {
      return `At ${t} in ${monthDesc}`
    }
  }
  return `${minDesc} ${hourDesc} ${domDesc} ${monthDesc} ${dowDesc}`
}

function matches(parsed, val) {
  if (parsed.type === 'every' || parsed.type === 'everyN') return true
  return parsed.values?.includes(val)
}

function findNextRuns(parsed, count = 5) {
  if (parsed.some(p => p.type === 'invalid')) return []
  const now = new Date()
  const runs = []
  let current = new Date(now)
  current.setSeconds(0, 0)
  current.setMinutes(current.getMinutes() + 1)

  let iterations = 0
  while (runs.length < count && iterations < 525600) {
    const m = current.getMinutes()
    const h = current.getHours()
    const d = current.getDate()
    const mo = current.getMonth() + 1
    const dw = current.getDay()

    if (matches(parsed[0], m) && matches(parsed[1], h) && matches(parsed[2], d) && matches(parsed[3], mo) && matches(parsed[4], dw)) {
      runs.push(new Date(current))
    }
    current.setMinutes(current.getMinutes() + 1)
    iterations++
  }
  return runs
}

function fmtRun(date) {
  return date.toLocaleString(undefined, {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const PRESETS = [
  { label: 'Every hour', cron: '0 * * * *' },
  { label: 'Weekdays at 9am', cron: '0 9 * * 1-5' },
  { label: 'Every day at midnight', cron: '0 0 * * *' },
  { label: 'Every 15 minutes', cron: '*/15 * * * *' },
  { label: 'First day of every month', cron: '0 0 1 * *' },
]

export default function CronParser() {
  const [input, setInput] = useState('')

  const fields = useMemo(() => {
    const parts = input.trim().split(/\s+/)
    if (parts.length !== 5) return null
    return parts.map((p, i) => parseField(p, [0, 0, 1, 1, 0][i], [59, 23, 31, 12, 6][i]))
  }, [input])

  const error = useMemo(() => {
    if (!input.trim()) return false
    const parts = input.trim().split(/\s+/)
    if (parts.length !== 5) return 'Cron expression must have exactly 5 fields'
    if (fields?.some(f => f?.type === 'invalid')) return 'Invalid cron expression — check each field'
    return false
  }, [input, fields])

  const description = useMemo(() => {
    if (!fields || error) return ''
    return buildDescription(fields, input)
  }, [fields, error, input])

  const nextRuns = useMemo(() => {
    if (!fields || error) return []
    return findNextRuns(fields, 5)
  }, [fields, error])

  const fieldValues = useMemo(() => {
    if (!fields) return []
    return input.trim().split(/\s+/)
  }, [input, fields])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Timer className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">Cron Expression Parser</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Parse cron expressions and understand when they run.
      </p>

      <div className="mb-6">
        <label className="text-xs font-mono text-muted-foreground mb-1.5 block">Cron expression</label>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="0 9 * * 1"
          className={`w-full rounded-lg border bg-card px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            error ? 'border-red-500' : 'border-input'
          }`}
          spellCheck={false}
        />
        {error && <p className="mt-1.5 text-xs font-mono text-red-500">{error}</p>}
      </div>

      {fields && !error && (
        <>
          {description && (
            <div className="rounded-lg border border-green-500/30 bg-green-500/5 px-4 py-3 mb-4">
              <p className="text-sm font-mono text-green-500 font-medium">{description}</p>
            </div>
          )}

          <div className="grid grid-cols-5 gap-2 mb-6">
            {FIELD_NAMES.map((name, i) => (
              <div key={name} className="rounded-lg border border-input bg-card p-3 text-center">
                <div className="text-xs font-mono text-muted-foreground mb-1">{name}</div>
                <div className="text-sm font-mono font-bold text-foreground">{fieldValues[i]}</div>
              </div>
            ))}
          </div>

          {nextRuns.length > 0 && (
            <div className="rounded-lg border border-input bg-card p-4 mb-6">
              <h3 className="text-sm font-mono font-medium mb-3">Next 5 Run Times</h3>
              <div className="space-y-1.5">
                {nextRuns.map((run, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm font-mono">
                    <span className="text-muted-foreground w-5">#{i + 1}</span>
                    <span>{fmtRun(run)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="rounded-lg border border-input bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-xs font-mono font-medium text-muted-foreground">Common Presets</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PRESETS.map(p => (
            <button
              key={p.cron}
              onClick={() => setInput(p.cron)}
              className="flex items-center gap-3 rounded-lg border border-input bg-background/30 px-3 py-2 text-left transition-colors hover:bg-accent/10"
            >
              <code className="text-xs font-mono text-primary">{p.cron}</code>
              <span className="text-xs font-mono text-muted-foreground truncate">{p.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

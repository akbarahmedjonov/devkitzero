import { useState, useMemo, useEffect } from 'react'
import { Clock } from 'lucide-react'
import CopyButton from './CopyButton.jsx'

function detectScale(ts) {
  if (ts > 1e12) return 'ms'
  return 's'
}

function toRelative(date) {
  const now = Date.now()
  const diff = date.getTime() - now
  const abs = Math.abs(diff)
  const seconds = Math.floor(abs / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  const prefix = diff < 0 ? 'ago' : 'from now'

  if (seconds < 60) return `${seconds}s ${prefix}`
  if (minutes < 60) return `${minutes}m ${prefix}`
  if (hours < 24) return `${hours}h ${prefix}`
  if (days < 7) return `${days}d ${prefix}`
  if (weeks < 5) return `${weeks}w ${prefix}`
  if (months < 12) return `${months}mo ${prefix}`
  return `${years}y ${prefix}`
}

function fmtDate(date) {
  return date.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

function fmtUTC(date) {
  return date.toUTCString()
}

function fmtISO(date) {
  return date.toISOString()
}

export default function TimestampConverter() {
  const [unixInput, setUnixInput] = useState(() => Math.floor(Date.now() / 1000).toString())
  const [dateInput, setDateInput] = useState(() => {
    const now = new Date()
    const offset = now.getTimezoneOffset()
    const local = new Date(now.getTime() - offset * 60000)
    return local.toISOString().slice(0, 16)
  })
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const unixDate = useMemo(() => {
    const raw = parseFloat(unixInput)
    if (isNaN(raw) || !unixInput.trim()) return null
    const scale = detectScale(raw)
    const ms = scale === 'ms' ? raw : raw * 1000
    const d = new Date(ms)
    if (isNaN(d.getTime())) return null
    return d
  }, [unixInput])

  const humanDate = useMemo(() => {
    if (!dateInput) return null
    const d = new Date(dateInput)
    if (isNaN(d.getTime())) return null
    return d
  }, [dateInput])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Clock className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-mono font-bold tracking-tight">Timestamp Converter</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Convert between Unix timestamps and human-readable dates.
      </p>

      <div className="space-y-6">
        <div className="rounded-lg border border-input bg-card p-4 sm:p-5">
          <h3 className="text-sm font-mono font-medium mb-3">Unix → Human</h3>
          <input
            type="text"
            value={unixInput}
            onChange={e => setUnixInput(e.target.value)}
            placeholder="Enter Unix timestamp..."
            className="w-full rounded-lg border border-input bg-background/30 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring mb-3"
          />
          {unixDate && (
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between"><span className="text-muted-foreground">Local</span><span>{fmtDate(unixDate)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">UTC</span><span>{fmtUTC(unixDate)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Relative</span><span>{toRelative(unixDate)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">ISO 8601</span><span className="text-xs break-all text-right max-w-[60%]">{fmtISO(unixDate)}</span></div>
            </div>
          )}
          {!unixDate && unixInput.trim() && (
            <p className="text-xs font-mono text-red-500">Invalid timestamp</p>
          )}
        </div>

        <div className="rounded-lg border border-input bg-card p-4 sm:p-5">
          <h3 className="text-sm font-mono font-medium mb-3">Human → Unix</h3>
          <input
            type="datetime-local"
            value={dateInput}
            onChange={e => setDateInput(e.target.value)}
            className="w-full rounded-lg border border-input bg-background/30 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring mb-3"
          />
          {humanDate && (
            <div className="space-y-2 text-sm font-mono">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Seconds</span>
                <div className="flex items-center gap-2">
                  <span>{Math.floor(humanDate.getTime() / 1000)}</span>
                  <CopyButton value={Math.floor(humanDate.getTime() / 1000).toString()} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Milliseconds</span>
                <div className="flex items-center gap-2">
                  <span>{humanDate.getTime()}</span>
                  <CopyButton value={humanDate.getTime().toString()} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-input bg-card p-4 sm:p-5">
          <h3 className="text-sm font-mono font-medium mb-3">Current Time</h3>
          <div className="flex items-center justify-between">
            <div className="text-sm font-mono">
              <span className="text-muted-foreground">Unix: </span>
              <span className="font-bold">{Math.floor(now / 1000)}</span>
            </div>
            <CopyButton value={Math.floor(now / 1000).toString()} />
          </div>
          <div className="text-xs font-mono text-muted-foreground mt-2">
            {fmtDate(new Date(now))} — updating live
          </div>
        </div>
      </div>
    </div>
  )
}

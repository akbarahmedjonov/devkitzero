import { useState, useMemo } from 'react'
import { Shield, Eye, EyeOff, Type, Hash, Asterisk, Ruler, Grid3x3, Hourglass } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

const SPECIAL = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~"

function countSets(str) {
  let lower = 0, upper = 0, num = 0, special = 0
  for (const ch of str) {
    if (ch >= 'a' && ch <= 'z') lower++
    else if (ch >= 'A' && ch <= 'Z') upper++
    else if (ch >= '0' && ch <= '9') num++
    else if (SPECIAL.includes(ch)) special++
  }
  return { lower, upper, num, special }
}

function poolSize(s) {
  let r = 0
  if (s.lower > 0) r += 26
  if (s.upper > 0) r += 26
  if (s.num > 0) r += 10
  if (s.special > 0) r += SPECIAL.length
  return r
}

function formatDur(sec) {
  if (!isFinite(sec) || sec <= 0) return '—'
  const u = [[60, 'second'], [60, 'minute'], [24, 'hour'], [365, 'day'], [1e12, 'year']]
  let r = sec
  for (const [d, l] of u) {
    if (r < d) { const n = Math.round(r); return `${n.toLocaleString()} ${l}${n !== 1 ? 's' : ''}` }
    r /= d
  }
  return `${r.toExponential(2)} years`
}

const STRENGTH_COLORS = {
  'Very Strong': '#4dff91',
  'Strong': '#4dff91',
  'Okay': '#f5a623',
  'Weak': '#ff4d4d',
}

export default function PasswordStrength() {
  const [pw, setPw] = useState('')
  const [visible, setVisible] = useState(false)

  const sets = useMemo(() => countSets(pw), [pw])
  const R = useMemo(() => poolSize(sets), [sets])
  const L = pw.length
  const E = L > 0 && R > 0 ? L * Math.log2(R) : 0
  const sec = useMemo(() => Math.pow(2, E) / 100e9, [E])

  const strength = useMemo(() => {
    const levels = [[80, 'Very Strong'], [60, 'Strong'], [35, 'Okay'], [0, 'Weak']]
    for (const [m, l] of levels) if (E >= m) return l
    return '—'
  }, [E])

  const color = STRENGTH_COLORS[strength] || '#666'

  const items = [
    { icon: Type, label: 'Small letters', count: sets.lower },
    { icon: Type, label: 'Capital letters', count: sets.upper },
    { icon: Hash, label: 'Numbers', count: sets.num },
    { icon: Asterisk, label: 'Symbols', count: sets.special },
  ]

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl font-mono">
          <Shield className="h-5 w-5" style={{ color: '#7fc8ff' }} />
          Password Strength Checker
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              type={visible ? 'text' : 'password'}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Type a password..."
              className="pr-10 font-mono bg-[#111] border-[#222] text-white placeholder-[#444]"
            />
            <button
              onClick={() => setVisible(!visible)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#666] hover:text-white"
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[#222] bg-[#111] p-4">
          <Shield className="h-5 w-5" style={{ color }} />
          <span className="font-semibold font-mono text-sm" style={{ color }}>{strength}</span>
          {E > 0 && <span className="text-xs text-[#666] ml-auto font-mono">{E.toFixed(2)} bits</span>}
        </div>

        <div>
          <h4 className="text-sm font-mono text-[#666] mb-2">Character sets</h4>
          <div className="grid grid-cols-2 gap-2">
            {items.map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-lg border border-[#222] bg-[#111] px-3 py-2">
                <span className="flex items-center gap-2 text-sm font-mono text-white">
                  <item.icon className="h-3.5 w-3.5 text-[#666]" />
                  {item.label}
                </span>
                <span className="text-xs font-mono text-[#666]">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-mono text-[#666] mb-2">Details</h4>
          <div className="space-y-1">
            {[
              { icon: Ruler, label: 'Length', value: L },
              { icon: Grid3x3, label: 'Character kinds', value: R },
              { icon: Hourglass, label: 'Crack time', value: formatDur(sec) },
            ].map((d) => (
              <div key={d.label} className="flex items-center justify-between rounded-lg border border-[#222] bg-[#111] px-3 py-2">
                <span className="flex items-center gap-2 text-sm font-mono text-white">
                  <d.icon className="h-3.5 w-3.5 text-[#666]" />
                  {d.label}
                </span>
                <span className="text-sm font-mono text-white">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

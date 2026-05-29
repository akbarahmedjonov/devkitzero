import { useState, useMemo } from 'react'
import { DollarSign, Clock, CalendarDays, Calendar, CalendarRange } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
}

export default function UnderpaidCalculator() {
  const [annual, setAnnual] = useState('')

  const breakdown = useMemo(() => {
    const a = parseFloat(annual)
    if (!a || a <= 0) return null
    return [
      { icon: Clock, label: 'Per hour', value: fmt(a / 2080), note: '2080 hours/year' },
      { icon: CalendarDays, label: 'Per day', value: fmt(a / 260), note: '260 days/year' },
      { icon: Calendar, label: 'Per week', value: fmt(a / 52), note: '52 weeks/year' },
      { icon: CalendarRange, label: 'Per month', value: fmt(a / 12), note: '12 months/year' },
    ]
  }, [annual])

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl"><DollarSign className="h-5 w-5 text-primary" /> "Am I Being Underpaid?" Calculator</CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-6">
        <div className="max-w-xs">
          <label className="text-sm font-medium text-muted-foreground mb-1 block">Annual salary (USD)</label>
          <Input type="number" value={annual} onChange={(e) => setAnnual(e.target.value)} placeholder="e.g. 60000" min="0" />
        </div>

        {breakdown ? (
          <div className="grid grid-cols-2 gap-3">
            {breakdown.map((b) => (
              <div key={b.label} className="rounded-lg border bg-card/20 p-4">
                <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                  <b.icon className="h-3.5 w-3.5" />
                  {b.label}
                </div>
                <div className="text-xl font-bold tracking-tight">{b.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{b.note}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-muted p-8 text-center text-sm text-muted-foreground">
            Enter an annual salary to see the breakdown
          </div>
        )}
      </CardContent>
    </Card>
  )
}

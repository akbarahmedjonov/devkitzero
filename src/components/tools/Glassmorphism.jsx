import { useState, useMemo } from 'react'
import { Droplets, Clipboard, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'

export default function Glassmorphism() {
  const [opacity, setOpacity] = useState(15)
  const [blur, setBlur] = useState(10)
  const [radius, setRadius] = useState(16)
  const [borderOp, setBorderOp] = useState(20)
  const [saturate, setSaturate] = useState(180)
  const [copied, setCopied] = useState(false)

  const css = useMemo(() =>
    `background: rgba(255,255,255,${(opacity / 100).toFixed(2)});
backdrop-filter: blur(${blur}px) saturate(${(saturate / 100).toFixed(2)});
-webkit-backdrop-filter: blur(${blur}px) saturate(${(saturate / 100).toFixed(2)});
border-radius: ${radius}px;
border: 1px solid rgba(255,255,255,${(borderOp / 100).toFixed(2)});`
    , [opacity, blur, radius, borderOp, saturate])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(css)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const sliders = [
    { label: 'Opacity', value: opacity, set: setOpacity, min: 0, max: 100 },
    { label: 'Blur (px)', value: blur, set: setBlur, min: 0, max: 40 },
    { label: 'Border Radius (px)', value: radius, set: setRadius, min: 0, max: 40 },
    { label: 'Border Opacity', value: borderOp, set: setBorderOp, min: 0, max: 100 },
    { label: 'Saturation (%)', value: saturate, set: setSaturate, min: 0, max: 200 },
  ]

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl"><Droplets className="h-5 w-5 text-primary" /> CSS Glassmorphism Generator</CardTitle>
      </CardHeader>
      <CardContent className="px-0 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {sliders.map((s) => (
            <div key={s.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">{s.label}</span>
                <span className="font-mono text-xs">{s.value}{s.label === 'Saturation (%)' ? '%' : ''}</span>
              </div>
              <Slider min={s.min} max={s.max} value={s.value} onChange={(e) => s.set(Number(e.target.value))} />
            </div>
          ))}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-muted-foreground">CSS Output</span>
              <Button variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <pre className="rounded-lg border bg-background/30 p-3 text-xs font-mono text-muted-foreground whitespace-pre-wrap">{css}</pre>
          </div>
        </div>

        <div className="rounded-xl flex items-center justify-center min-h-[300px]" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
          <div
            className="w-full mx-6 p-8 text-center text-white rounded-xl transition-all duration-200"
            style={{
              background: `rgba(255,255,255,${opacity / 100})`,
              backdropFilter: `blur(${blur}px) saturate(${saturate / 100})`,
              WebkitBackdropFilter: `blur(${blur}px) saturate(${saturate / 100})`,
              borderRadius: `${radius}px`,
              border: `1px solid rgba(255,255,255,${borderOp / 100})`,
            }}
          >
            <Droplets className="h-8 w-8 mx-auto" />
            <p className="mt-2 font-semibold">Glass Preview</p>
            <small className="opacity-70">Adjust the sliders</small>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

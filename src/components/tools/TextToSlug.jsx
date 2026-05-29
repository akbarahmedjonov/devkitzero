import { useState } from 'react'
import { Link2, Clipboard, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

function toSlug(str) {
  return str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
}

export default function TextToSlug() {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const slug = toSlug(text)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(slug)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl"><Link2 className="h-5 w-5 text-primary" /> Text to SEO Slug Generator</CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-1 block">Title or phrase</label>
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. My Awesome Blog Post Title!" />
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-1 block">Generated slug</label>
          <div className="flex gap-2">
            <div className="flex-1 flex items-center rounded-lg border border-input bg-background/30 px-3 h-9 text-sm font-mono text-muted-foreground">
              <span className="text-muted-foreground/50">/</span>{slug || <span className="text-muted-foreground/30 italic">type something above</span>}
            </div>
            <Button variant="outline" size="icon" onClick={handleCopy} disabled={!slug}>
              {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

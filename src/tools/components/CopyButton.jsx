import { useState } from 'react'
import { Clipboard, Check } from 'lucide-react'

export default function CopyButton({ value, label = 'Copy', className = '' }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API not available
    }
  }

  return (
    <>
      <button
        onClick={copy}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-input bg-background/30 px-3 py-1.5 text-xs font-mono transition-colors hover:bg-accent/50 ${className}`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-green-500" />
        ) : (
          <Clipboard className="h-3.5 w-3.5" />
        )}
        <span className={copied ? 'text-green-500' : ''}>
          {copied ? 'Copied!' : label}
        </span>
      </button>
      {copied && (
        <div className="fixed bottom-6 right-6 z-50 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg">
          Copied!
        </div>
      )}
    </>
  )
}

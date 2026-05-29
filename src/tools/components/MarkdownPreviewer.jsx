import { useState, useMemo } from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.use({ breaks: true, gfm: true })

const DEFAULT_MD = `# Welcome to the Markdown Previewer

## Basic Formatting

**Bold text** and *italic text* and ~~strikethrough~~.

## Lists

- Item 1
- Item 2
  - Nested item

1. First
2. Second

## Code

Inline \`code\` looks like this.

\`\`\`js
function hello() {
  console.log("Hello, world!");
}
\`\`\`

## Blockquotes

> This is a blockquote.

## Tables

| Name  | Age |
|-------|-----|
| Alice | 30  |
| Bob   | 25  |

## Links & Images

[Visit GitHub](https://github.com)

---

Start typing your own Markdown above!
`

export default function MarkdownPreviewer() {
  const [input, setInput] = useState(DEFAULT_MD)

  const html = useMemo(() => {
    try {
      return DOMPurify.sanitize(marked.parse(input))
    } catch {
      return '<p>Error parsing Markdown</p>'
    }
  }, [input])

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-xl font-mono font-bold tracking-tight">Markdown Previewer</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        Write Markdown on the left and see the rendered HTML preview on the right.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[calc(100vh-14rem)] min-h-[400px]">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          className="w-full h-full rounded-lg border border-input bg-card p-4 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
          spellCheck={false}
        />
        <div
          dangerouslySetInnerHTML={{ __html: html }}
          style={{
            color: '#d1d5db',
            fontSize: '0.95rem',
            lineHeight: '1.7',
            padding: '1rem',
          }}
          className="markdown-preview w-full h-full rounded-lg border border-input bg-card overflow-y-auto"
        />
      </div>
    </div>
  )
}

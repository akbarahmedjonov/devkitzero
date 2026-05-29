import { useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useSearch } from '../lib/search.js'
import tools from '../tools/index.js'

export default function ToolPage() {
  const { slug } = useParams()
  const { openSearch, modKey } = useSearch()
  const tool = useMemo(() => tools.find(t => t.slug === slug), [slug])

  useEffect(() => {
    if (tool) {
      document.title = `${tool.name} – DevKit`
    } else {
      document.title = 'Tool Not Found – DevKit'
    }
  }, [tool])

  if (!tool) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">Tool not found</h1>
          <p className="text-muted-foreground mt-2">No tool matches this URL.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mt-6"
          >
            <ArrowLeft className="h-4 w-4" />
            All Tools
          </Link>
        </div>
      </div>
    )
  }

  const ToolComponent = tool.component

  return (
    <div className="min-h-dvh bg-background">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All Tools
          </Link>
          <button
            onClick={openSearch}
            className="flex items-center gap-1 rounded-lg border border-input px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all"
            title={`${modKey}+K — Quick search`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            {modKey}K
          </button>
        </div>
        <ToolComponent />
      </div>
    </div>
  )
}

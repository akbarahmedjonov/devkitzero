import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, Shield, KeyRound, Braces, Search, Link2, Palette, DollarSign, ChevronLeft, ChevronRight, Droplets } from 'lucide-react'
import { cn } from '@/lib/utils'
import PasswordStrength from '../tools/PasswordStrength.jsx'
import JwtTool from '../tools/JwtTool.jsx'
import JsonTool from '../tools/JsonTool.jsx'
import RegexTester from '../tools/RegexTester.jsx'
import ColorFormatConverter from '../tools/ColorFormatConverter.jsx'
import TextToSlug from '../tools/TextToSlug.jsx'
import UiGenerator from '../tools/UiGenerator.jsx'
import UnderpaidCalculator from '../tools/UnderpaidCalculator.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const tabs = [
  { id: 'password', icon: Shield, label: 'Password' },
  { id: 'jwt', icon: KeyRound, label: 'JWT' },
  { id: 'json', icon: Braces, label: 'JSON' },
  { id: 'regex', icon: Search, label: 'Regex' },
  { id: 'color', icon: Droplets, label: 'Color' },
  { id: 'slug', icon: Link2, label: 'Slug' },
  { id: 'ui', icon: Palette, label: 'UI Kit' },
  { id: 'salary', icon: DollarSign, label: 'Salary' },
]

const components = {
  password: PasswordStrength,
  jwt: JwtTool,
  json: JsonTool,
  regex: RegexTester,
  color: ColorFormatConverter,
  slug: TextToSlug,
  ui: UiGenerator,
  salary: UnderpaidCalculator,
}

export default function Workspace({ onHome, initialTool }) {
  const [active, setActive] = useState(initialTool || 'password')
  const [expanded, setExpanded] = useState(true)
  const ActiveComponent = components[active]

  return (
    <div className="flex flex-col-reverse md:flex-row h-dvh">
      {/* Mobile bottom bar / desktop sidebar */}
      <aside className={cn(
        'flex md:flex-col items-center justify-between md:justify-start w-full border-t md:border-t-0 md:border-r bg-card/70 backdrop-blur-md py-1 md:py-3 px-2 md:px-0 md:gap-3 shrink-0 z-10 transition-all duration-200',
        expanded ? 'md:w-44' : 'md:w-14',
      )}>
        {/* Top section: toggle + home */}
        <div className="hidden md:flex flex-col items-center w-full gap-2">
          <div className={cn('flex items-center w-full', expanded ? 'justify-between px-3' : 'justify-center')}>
            {expanded && (
              <button
                onClick={onHome}
                className="flex items-center gap-2 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-all px-2"
                title="Home"
              >
                <Home className="h-4 w-4 shrink-0" />
                <span className="text-xs font-medium">Home</span>
              </button>
            )}
            <button
              onClick={() => setExpanded(!expanded)}
              className={cn(
                'flex items-center justify-center h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-all',
                !expanded && 'mt-2',
              )}
              title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {expanded ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
          <div className="w-[90%] border-t" />
        </div>

        {/* Tabs - horizontal on mobile, vertical on desktop */}
        <div className={cn(
          'flex md:flex-col items-center w-full justify-around',
          expanded ? 'md:items-stretch md:px-2 md:gap-0.5' : 'md:items-center md:gap-1',
        )}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={cn(
                'flex items-center transition-all rounded-lg',
                expanded
                  ? 'gap-2.5 px-3 py-2 justify-start text-xs'
                  : 'justify-center gap-1.5 px-2 py-1.5 md:px-0 md:py-0 md:h-9 md:w-9',
                'md:text-sm',
                active === t.id
                  ? expanded
                    ? 'bg-primary/10 text-primary'
                    : 'bg-primary/10 text-primary md:bg-primary md:text-primary-foreground md:shadow'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/10',
              )}
              title={!expanded ? t.label : undefined}
            >
              <t.icon className="h-4 w-4 shrink-0" />
              {expanded ? (
                <span className="text-xs font-medium">{t.label}</span>
              ) : (
                <span className="md:sr-only text-[10px] leading-none md:hidden">{t.label}</span>
              )}
            </button>
          ))}
        </div>

        {/* Theme toggle - on mobile, placed at the end of the row */}
        <div className="flex md:flex-col items-center md:mt-auto">
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Always show theme toggle on mobile via absolute positioned button */}
      <button
        onClick={() => document.documentElement.classList.toggle('dark')}
        className="md:hidden fixed top-3 right-3 z-20 flex items-center justify-center h-8 w-8 rounded-lg bg-background/80 backdrop-blur border text-muted-foreground hover:text-foreground shadow-sm"
        title="Toggle theme"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dark:hidden"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hidden dark:block"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </button>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
            >
              <ActiveComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

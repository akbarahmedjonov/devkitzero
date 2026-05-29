import { useState, useEffect, useCallback } from 'react'
import { Outlet } from 'react-router-dom'
import QuickSearch from './QuickSearch.jsx'
import { SearchContext } from '../lib/search.js'

function useOs() {
  const [os] = useState(() =>
    navigator.platform.toLowerCase().includes('mac') ? 'mac' : 'win'
  )
  return os
}

export default function RootLayout() {
  const [searchOpen, setSearchOpen] = useState(false)
  const os = useOs()
  const modKey = os === 'mac' ? '\u2318' : 'Ctrl'

  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const openSearch = useCallback(() => setSearchOpen(true), [])

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(prev => !prev)
      }
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [searchOpen])

  return (
    <SearchContext.Provider value={{ openSearch, modKey }}>
      <QuickSearch key={searchOpen ? 'open' : 'closed'} open={searchOpen} onClose={closeSearch} />
      <Outlet />
    </SearchContext.Provider>
  )
}

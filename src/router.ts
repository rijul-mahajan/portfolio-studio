import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

/** Hash routes, so the build works on any static host without rewrite rules. */
export const go = (path: string) => {
  location.hash = `#/${path}`
}

// Anchors such as "#faq" belong to the landing page, so only "#/…" counts as a route.
const read = () => (location.hash.startsWith('#/') ? location.hash.slice(2) : '')

export function useRoute(): string[] {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    let current = read()
    const change = () => {
      const next = read()
      if (next === current) return
      current = next
      const show = () => {
        flushSync(() => setRoute(next))
        scrollTo({ top: 0, behavior: 'instant' })
      }
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(show)
      else show()
    }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  return route.split('/').filter(Boolean)
}

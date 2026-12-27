import { useCallback, useEffect, useRef, useState } from 'react'
import { commit, redo, startHistory, undo, type History } from '../../core/history'
import type { Portfolio } from '../../core/model'
import { getPortfolio, savePortfolio } from '../../core/storage'

export type SaveState = 'saved' | 'saving' | 'error'
/** Applies a change. Edits that share a key and follow quickly become one undo step. */
export type Edit = (key: string, change: (p: Portfolio) => Portfolio) => void

const SAVE_DELAY = 500

export function useEditor(id: string) {
  const [history, setHistory] = useState<History<Portfolio> | null | 'missing' | 'failed'>(null)
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const pending = useRef<Portfolio | null>(null)
  const saved = useRef<Portfolio | null>(null)
  const loaded = history && typeof history === 'object' ? history : null
  const portfolio = loaded?.present ?? null

  useEffect(() => {
    getPortfolio(id).then(
      (p) => {
        saved.current = p
        setHistory(p ? startHistory(p) : 'missing')
      },
      () => setHistory('failed'),
    )
  }, [id])

  const flush = useCallback(async () => {
    const next = pending.current
    if (!next) return
    pending.current = null
    try {
      await savePortfolio({ ...next, updatedAt: Date.now() })
      saved.current = next
      if (!pending.current) setSaveState('saved')
    } catch {
      pending.current ??= next
      setSaveState('error')
    }
  }, [])

  useEffect(() => {
    if (!portfolio || portfolio === saved.current) return
    pending.current = portfolio
    setSaveState('saving')
    const timer = setTimeout(flush, SAVE_DELAY)
    return () => clearTimeout(timer)
  }, [portfolio, flush])

  // Save at once when the page is hidden or closed, or the editor is left.
  useEffect(() => {
    const hide = () => document.visibilityState === 'hidden' && void flush()
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      void flush()
    }
  }, [flush])

  const change = useCallback(
    (step: (h: History<Portfolio>) => History<Portfolio>) => setHistory((h) => (h && typeof h === 'object' ? step(h) : h)),
    [],
  )
  const edit = useCallback<Edit>((key, update) => {
    const at = Date.now()
    change((h) => commit(h, update(h.present), key, at))
  }, [change])

  return {
    status: history === null ? 'loading' : typeof history === 'string' ? history : 'ready',
    portfolio,
    saveState,
    edit,
    retry: flush,
    undo: useCallback(() => change(undo), [change]),
    redo: useCallback(() => change(redo), [change]),
    canUndo: Boolean(loaded?.past.length),
    canRedo: Boolean(loaded?.future.length),
  }
}

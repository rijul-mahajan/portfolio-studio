import { useSyncExternalStore } from 'react'

interface Toast {
  id: number
  message: string
  tone: 'info' | 'error'
  action?: { label: string; run: () => void }
}

let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()
const publish = (next: Toast[]) => {
  toasts = next
  listeners.forEach((l) => l())
}
const dismiss = (id: number) => publish(toasts.filter((t) => t.id !== id))

export function toast(message: string, options: Partial<Pick<Toast, 'tone' | 'action'>> = {}) {
  const id = nextId++
  publish([...toasts.slice(-2), { id, message, tone: 'info', ...options }])
  setTimeout(() => dismiss(id), options.action || options.tone === 'error' ? 8000 : 3500)
}

export const toastError = (error: unknown) =>
  toast(error instanceof Error ? error.message : 'Something went wrong. Please try again.', { tone: 'error' })

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function Toasts() {
  const items = useSyncExternalStore(subscribe, () => toasts)
  return (
    <div className="toasts" role="status">
      {items.map(({ id, message, tone, action }) => (
        <div key={id} className={`toast ${tone}`}>
          <span>{message}</span>
          {action && <button onClick={() => (action.run(), dismiss(id))}>{action.label}</button>}
        </div>
      ))}
    </div>
  )
}

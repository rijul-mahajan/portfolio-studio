import { useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'

interface Props<T> {
  items: T[]
  label: (item: T) => string
  onChange: (items: T[]) => void
  children: (item: T, handle: ReactNode) => ReactNode
}

const move = <T,>(items: T[], from: number, to: number) => {
  const next = [...items]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/** Reorder by dragging the handle (mouse, pen or touch) or with the arrow keys while it has focus. */
export function SortableList<T extends { id: string }>({ items, label, onChange, children }: Props<T>) {
  const list = useRef<HTMLUListElement>(null)
  const [drag, setDrag] = useState<{ id: string; order: T[] } | null>(null)
  const [announcement, announce] = useState('')
  const shown = drag?.order ?? items

  const start = (event: React.PointerEvent, item: T) => {
    if (event.button !== 0) return
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).focus()
    let order = items
    setDrag({ id: item.id, order })
    const track = (e: PointerEvent) => {
      const rows = [...list.current!.children] as HTMLElement[]
      const from = order.findIndex((o) => o.id === item.id)
      // Compare with neighbours' centres, so rows of different heights do not flicker.
      const to = rows.reduce((index, row, i) => {
        const { top, height } = row.getBoundingClientRect()
        if (i < from && e.clientY < top + height / 2) return Math.min(index, i)
        if (i > from && e.clientY > top + height / 2) return i
        return index
      }, from)
      if (to !== from) setDrag({ id: item.id, order: (order = move(order, from, to)) })
    }
    const stop = (e: Event) => {
      removeEventListener('pointermove', track)
      removeEventListener('pointerup', stop)
      removeEventListener('pointercancel', stop)
      setDrag(null)
      if (e.type === 'pointerup' && order !== items) onChange(order)
    }
    addEventListener('pointermove', track)
    addEventListener('pointerup', stop)
    addEventListener('pointercancel', stop)
  }

  const key = (event: React.KeyboardEvent<HTMLElement>, item: T) => {
    const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
    if (!step) return
    event.preventDefault()
    const from = items.findIndex((i) => i.id === item.id)
    const to = from + step
    if (to < 0 || to >= items.length) return
    const handle = event.currentTarget
    onChange(move(items, from, to))
    announce(`${label(item)}, position ${to + 1} of ${items.length}`)
    requestAnimationFrame(() => handle.focus())
  }

  return (
    <>
      <ul className="sortable" ref={list}>
        {shown.map((item) => (
          <li key={item.id} className={drag?.id === item.id ? 'is-dragging' : ''}>
            {children(
              item,
              <button type="button" className="handle" aria-label={`Move ${label(item)}`} title="Drag, or use the arrow keys" onPointerDown={(e) => start(e, item)} onKeyDown={(e) => key(e, item)}>
                <Icon name="drag" />
              </button>,
            )}
          </li>
        ))}
      </ul>
      <span className="sr-only" role="status">{announcement}</span>
    </>
  )
}

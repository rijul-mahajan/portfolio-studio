export interface History<T> {
  past: T[]
  present: T
  future: T[]
  /** Key and time of the last edit, used to group fast typing into one undo step. */
  last: { key: string; at: number }
}

const LIMIT = 100
const GROUP_MS = 800

export const startHistory = <T>(present: T): History<T> => ({ past: [], present, future: [], last: { key: '', at: 0 } })

export function commit<T>(h: History<T>, next: T, key: string, at: number): History<T> {
  if (next === h.present) return h
  const grouped = key !== '' && key === h.last.key && at - h.last.at < GROUP_MS && h.past.length > 0
  return {
    past: grouped ? h.past : [...h.past, h.present].slice(-LIMIT),
    present: next,
    future: [],
    last: { key, at },
  }
}

export function undo<T>(h: History<T>): History<T> {
  if (!h.past.length) return h
  return {
    past: h.past.slice(0, -1),
    present: h.past.at(-1)!,
    future: [h.present, ...h.future],
    last: { key: '', at: 0 },
  }
}

export function redo<T>(h: History<T>): History<T> {
  if (!h.future.length) return h
  return {
    past: [...h.past, h.present],
    present: h.future[0],
    future: h.future.slice(1),
    last: { key: '', at: 0 },
  }
}

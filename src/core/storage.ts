import type { Portfolio } from './model'
import { normalizePortfolio } from './normalize'

const STORE = 'portfolios'
let opening: Promise<IDBDatabase> | undefined

function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('portfolio-studio', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch((error) => {
    opening = undefined
    throw error
  })
  return opening
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const request = action(tx.objectStore(STORE))
    // Wait for the whole transaction: a write can still fail on quota after its request succeeds.
    tx.oncomplete = () => resolve(request.result)
    tx.onerror = tx.onabort = () => reject(tx.error ?? request.error)
  })
}

export async function listPortfolios(): Promise<Portfolio[]> {
  const rows = await run('readonly', (s) => s.getAll())
  return rows.map(normalizePortfolio).sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function getPortfolio(id: string): Promise<Portfolio | null> {
  const row = await run('readonly', (s) => s.get(id))
  return row ? normalizePortfolio(row) : null
}

export const savePortfolio = (p: Portfolio) => run('readwrite', (s) => s.put(p))
export const deletePortfolio = (id: string) => run('readwrite', (s) => s.delete(id))

import { fromJsonResume, isJsonResume } from '../core/jsonresume'
import { uid, type Portfolio } from '../core/model'
import { normalizePortfolio } from '../core/normalize'
import { createPortfolio } from '../core/sample'
import { savePortfolio } from '../core/storage'

/** Reads a Portfolio Studio backup or a JSON Resume file and saves it as a new portfolio. */
export async function importFile(file: File): Promise<Portfolio> {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  let portfolio: Portfolio
  if (isJsonResume(data)) portfolio = createPortfolio('index', fromJsonResume(data))
  else if (data && typeof data === 'object' && 'content' in data) portfolio = { ...normalizePortfolio(data), id: uid(), updatedAt: Date.now() }
  else throw new Error('That file is not a portfolio backup or a JSON Resume.')
  await savePortfolio(portfolio)
  return portfolio
}

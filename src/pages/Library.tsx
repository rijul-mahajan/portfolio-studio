import { useEffect, useState } from 'react'
import { Brand } from '../components/Brand'
import { Icon } from '../components/Icon'
import { ImportButton } from '../components/ImportButton'
import { Thumbnail } from '../components/Preview'
import { toast, toastError } from '../components/Toasts'
import { uid, type Portfolio } from '../core/model'
import { TEMPLATES } from '../core/presets'
import { deletePortfolio, listPortfolios, savePortfolio } from '../core/storage'

const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
function ago(time: number): string {
  const minutes = Math.round((time - Date.now()) / 60_000)
  if (minutes > -1) return 'just now'
  if (minutes > -60) return RELATIVE.format(minutes, 'minute')
  if (minutes > -1440) return RELATIVE.format(Math.round(minutes / 60), 'hour')
  return RELATIVE.format(Math.round(minutes / 1440), 'day')
}

export function Library() {
  const [items, setItems] = useState<Portfolio[] | null>(null)
  const [failed, setFailed] = useState(false)
  const refresh = () => listPortfolios().then(setItems)

  useEffect(() => {
    listPortfolios().then(setItems, () => setFailed(true))
  }, [])

  const act = async (work: () => Promise<unknown>) => {
    try {
      await work()
      await refresh()
    } catch (error) {
      toastError(error)
    }
  }

  const duplicate = (p: Portfolio) =>
    act(() => savePortfolio({ ...p, id: uid(), name: `${p.name} copy`, createdAt: Date.now(), updatedAt: Date.now() }))

  const remove = (p: Portfolio) =>
    act(async () => {
      await deletePortfolio(p.id)
      toast(`Deleted “${p.name}”`, { action: { label: 'Undo', run: () => void act(() => savePortfolio(p)) } })
    })

  return (
    <div className="page">
      <header className="topbar">
        <Brand />
        <nav aria-label="Main">
          <ImportButton />
          <a className="btn primary" href="#/new"><Icon name="plus" />New</a>
        </nav>
      </header>
      <main>
        <h1>My portfolios</h1>
        {failed && (
          <div className="empty">
            <h2>This browser is blocking storage</h2>
            <p>Portfolios are saved in the browser. Private windows and strict settings can prevent that. Try a normal window.</p>
          </div>
        )}
        {!failed && !items && <div className="gallery" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}</div>}
        {items?.length === 0 && (
          <div className="empty">
            <h2>Nothing here yet</h2>
            <p>Pick a template, add your name, and you will have a site to look at in under a minute.</p>
            <a className="btn primary large" href="#/new">Create your first portfolio</a>
          </div>
        )}
        {items && items.length > 0 && (
          <ul className="gallery">
            {items.map((p) => (
              <li key={p.id} className="saved">
                <a href={`#/edit/${p.id}`}>
                  <Thumbnail portfolio={p} />
                  <h2>{p.name}</h2>
                  <p className="muted">{TEMPLATES.find((t) => t.id === p.design.template)!.name}, edited {ago(p.updatedAt)}</p>
                </a>
                <div className="saved-actions">
                  <button className="icon-btn" aria-label={`Duplicate ${p.name}`} title="Duplicate" onClick={() => duplicate(p)}><Icon name="copy" /></button>
                  <button className="icon-btn" aria-label={`Delete ${p.name}`} title="Delete" onClick={() => remove(p)}><Icon name="trash" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

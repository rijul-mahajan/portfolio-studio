import { useState } from 'react'
import { Brand } from '../components/Brand'
import { ImportButton } from '../components/ImportButton'
import { Thumbnail } from '../components/Preview'
import { toastError } from '../components/Toasts'
import { emptyContent, type TemplateId } from '../core/model'
import { TEMPLATES } from '../core/presets'
import { createPortfolio, sampleContent } from '../core/sample'
import { savePortfolio } from '../core/storage'
import { go } from '../router'

const content = sampleContent()
const samples = TEMPLATES.map((t) => ({ ...t, portfolio: createPortfolio(t.id, content) }))

export function Create({ initial }: { initial: TemplateId }) {
  const [template, setTemplate] = useState(initial)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [example, setExample] = useState(false)
  const [busy, setBusy] = useState(false)

  const create = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    const base = example ? sampleContent() : emptyContent()
    const profile = { ...base.profile, name: name.trim() || base.profile.name, role: role.trim() || base.profile.role }
    const portfolio = createPortfolio(template, { ...base, profile })
    try {
      await savePortfolio(portfolio)
      go(`edit/${portfolio.id}`)
    } catch (error) {
      toastError(error)
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <Brand />
        <nav aria-label="Main"><a href="#/portfolios">My portfolios</a></nav>
      </header>
      <main>
        <form className="create" onSubmit={create}>
          <div className="create-form">
            <h1>New portfolio</h1>
            <div className="field">
              <label htmlFor="name">Your name</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Okafor" autoComplete="name" autoFocus />
            </div>
            <div className="field">
              <label htmlFor="role">What you do</label>
              <input id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Product designer" autoComplete="organization-title" />
            </div>
            <fieldset className="segmented wide">
              <legend>Start with</legend>
              {[[false, 'A blank page'], [true, 'Example content']].map(([value, label]) => (
                <label key={String(value)}>
                  <input type="radio" name="start" checked={example === value} onChange={() => setExample(value as boolean)} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <button className="btn primary large" disabled={busy}>{busy ? 'Creating…' : 'Create portfolio'}</button>
            <div className="or">
              <p>Have a backup or a JSON Resume?</p>
              <ImportButton />
            </div>
          </div>
          <fieldset className="gallery pick">
            <legend>Choose a template. You can switch at any time.</legend>
            {samples.map((t) => (
              <label key={t.id}>
                <input type="radio" name="template" value={t.id} className="sr-only" checked={template === t.id} onChange={() => setTemplate(t.id)} />
                <Thumbnail portfolio={t.portfolio} />
                <strong>{t.name}</strong>
                <span>{t.description}</span>
              </label>
            ))}
          </fieldset>
        </form>
      </main>
    </div>
  )
}

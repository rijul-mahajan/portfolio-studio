import '../../styles/editor.css'
import { useCallback, useEffect, useState } from 'react'
import { Icon, type IconName } from '../../components/Icon'
import { Preview, type Reveal } from '../../components/Preview'
import { toastError } from '../../components/Toasts'
import type { Panel } from '../../core/checks'
import { exportHtml } from '../../export/zip'
import { ContentPanel } from './ContentPanel'
import { DesignPanel } from './DesignPanel'
import { PublishDialog } from './PublishDialog'
import { SettingsPanel } from './SettingsPanel'
import { useEditor } from './useEditor'

const DEVICES: { id: string; width: number; icon: IconName }[] = [
  { id: 'Desktop', width: 1280, icon: 'desktop' },
  { id: 'Tablet', width: 820, icon: 'tablet' },
  { id: 'Phone', width: 390, icon: 'phone' },
]
const TABS = ['Content', 'Design', 'Settings'] as const

export default function Editor({ id }: { id: string }) {
  const { status, portfolio, saveState, edit, retry, undo, redo, canUndo, canRedo } = useEditor(id)
  const [tab, setTab] = useState<(typeof TABS)[number]>('Content')
  const [panel, setPanelState] = useState<Panel | null>(null)
  const [device, setDevice] = useState(() => DEVICES[innerWidth < 640 ? 2 : 0])
  const [reveal, setReveal] = useState<Reveal | null>(null)
  const [publishing, setPublishing] = useState(false)
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit')

  const setPanel = useCallback((next: Panel | null) => {
    setPanelState(next)
    if (next) setReveal({ id: next === 'profile' ? 'top' : next })
  }, [])

  const select = useCallback((next: string) => {
    setTab('Content')
    setPanelState(next as Panel)
    setMobileView('edit')
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      const pressed = e.key.toLowerCase()
      if (pressed === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if (pressed === 'y') {
        e.preventDefault()
        redo()
      } else if (pressed === 's') {
        e.preventDefault()
        void retry()
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [undo, redo, retry])

  if (status === 'loading') return <div className="loading" role="status">Opening your portfolio…</div>
  if (!portfolio)
    return (
      <main className="notice">
        <h1>{status === 'missing' ? 'This portfolio is not here' : 'This browser is blocking storage'}</h1>
        <p>{status === 'missing' ? 'It may have been deleted, or made in another browser. Portfolios stay on the device where you create them.' : 'Portfolios are saved in the browser. Try a normal window instead of a private one.'}</p>
        <a className="btn primary" href="#/portfolios">My portfolios</a>
      </main>
    )

  const openInTab = async () => {
    // Open first: browsers block windows that appear after a wait.
    const tabWindow = window.open('', '_blank')
    try {
      const url = URL.createObjectURL(await exportHtml(portfolio))
      if (tabWindow) tabWindow.location.href = url
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (error) {
      tabWindow?.close()
      toastError(error)
    }
  }

  return (
    <div className="editor" data-view={mobileView}>
      <header className="editor-bar">
        <h1 className="sr-only">Editing {portfolio.name}</h1>
        <a className="icon-btn" href="#/portfolios" aria-label="My portfolios" title="My portfolios"><Icon name="back" /></a>
        <input className="doc-name" aria-label="Portfolio name" value={portfolio.name} onChange={(e) => edit('name', (p) => ({ ...p, name: e.target.value }))} onBlur={() => !portfolio.name.trim() && edit('', (p) => ({ ...p, name: 'Untitled portfolio' }))} />
        <span className={`save-state ${saveState}`} role="status">
          {saveState === 'error' ? <>Not saved <button onClick={() => void retry()}>Try again</button></> : saveState === 'saving' ? 'Saving…' : 'Saved'}
        </span>
        <div className="bar-group">
          <button className="icon-btn" onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl+Z)"><Icon name="undo" /></button>
          <button className="icon-btn" onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Icon name="redo" /></button>
        </div>
        <div className="bar-group devices" role="group" aria-label="Preview size">
          {DEVICES.map((d) => (
            <button key={d.id} className="icon-btn" aria-pressed={device === d} aria-label={d.id} title={d.id} onClick={() => setDevice(d)}><Icon name={d.icon} /></button>
          ))}
        </div>
        <button className="icon-btn" onClick={openInTab} aria-label="Open preview in a new tab" title="Open in a new tab"><Icon name="open" /></button>
        <button className="btn primary" onClick={() => setPublishing(true)}>Publish</button>
      </header>

      <aside className="editor-panel" aria-label="Edit">
        <div className="tabs" role="group" aria-label="Panel">
          {TABS.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => (setTab(t), setPanelState(null))}>{t}</button>)}
        </div>
        <div className="panel-scroll" key={`${tab}-${panel}`}>
          {tab === 'Content' && <ContentPanel {...{ portfolio, edit, undo, panel, setPanel }} />}
          {tab === 'Design' && <DesignPanel {...{ portfolio, edit, undo }} />}
          {tab === 'Settings' && <SettingsPanel {...{ portfolio, edit }} />}
        </div>
      </aside>

      <main className="editor-stage">
        <div className="device" style={{ maxWidth: device.id === 'Desktop' ? '100%' : device.width }}>
          <Preview portfolio={portfolio} width={device.width} title="Live preview of your site" reveal={reveal} onSelect={select} />
        </div>
      </main>

      <div className="mobile-switch segmented">
        {(['edit', 'preview'] as const).map((v) => <button key={v} aria-pressed={mobileView === v} onClick={() => setMobileView(v)}>{v === 'edit' ? 'Edit' : 'Preview'}</button>)}
      </div>

      {publishing && <PublishDialog portfolio={portfolio} onClose={() => setPublishing(false)} onFix={(p) => (setPublishing(false), setTab('Content'), setPanel(p), setMobileView('edit'))} />}
    </div>
  )
}

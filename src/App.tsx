import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Toasts } from './components/Toasts'
import { TEMPLATE_IDS, type TemplateId } from './core/model'
import { Create } from './pages/Create'
import { Landing } from './pages/Landing'
import { Library } from './pages/Library'
import { useRoute } from './router'

const Editor = lazy(() => import('./pages/editor/Editor'))

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError = (error: Error) => ({ error })
  render() {
    if (!this.state.error) return this.props.children
    return (
      <main className="notice">
        <h1>Something went wrong</h1>
        <p>Your saved work is safe in this browser. Reload the page to continue.</p>
        <p className="muted">{this.state.error.message}</p>
        <button className="btn primary" onClick={() => location.reload()}>Reload</button>
      </main>
    )
  }
}

const TITLES: Record<string, string> = { portfolios: 'My portfolios', new: 'New portfolio', edit: 'Editor' }

export function App() {
  const [page = '', param = ''] = useRoute()
  useEffect(() => {
    document.title = TITLES[page] ? `${TITLES[page]} · Portfolio Studio` : 'Portfolio Studio: make a personal website that feels like yours'
  }, [page])

  let view
  if (page === 'portfolios') view = <Library />
  else if (page === 'new') view = <Create initial={TEMPLATE_IDS.includes(param as TemplateId) ? (param as TemplateId) : 'index'} />
  else if (page === 'edit' && param) view = <Editor key={param} id={param} />
  else view = <Landing />

  return (
    <ErrorBoundary>
      <Suspense fallback={<div className="loading" role="status">Opening the editor…</div>}>{view}</Suspense>
      <Toasts />
    </ErrorBoundary>
  )
}

import { useMemo, useState } from 'react'
import { Dialog } from '../../components/Dialog'
import { Icon, type IconName } from '../../components/Icon'
import { toast, toastError } from '../../components/Toasts'
import { checkPortfolio, type Panel } from '../../core/checks'
import type { Portfolio } from '../../core/model'
import { download, exportHtml, exportJson, exportZip, slug } from '../../export/zip'

const OPTIONS: { id: string; title: string; note: string; icon: IconName; make: (p: Portfolio) => Promise<Blob> | Blob; suffix: string }[] = [
  { id: 'zip', title: 'Website (ZIP)', note: 'A folder ready for Netlify, GitHub Pages or any host.', icon: 'download', make: exportZip, suffix: '-website.zip' },
  { id: 'html', title: 'Single file (HTML)', note: 'Everything in one page. Handy for sending to someone.', icon: 'download', make: exportHtml, suffix: '.html' },
  { id: 'json', title: 'Backup (JSON)', note: 'Import it later, here or on another computer.', icon: 'download', make: exportJson, suffix: '-backup.json' },
]

export function PublishDialog({ portfolio, onClose, onFix }: { portfolio: Portfolio; onClose: () => void; onFix: (panel: Panel) => void }) {
  const checks = useMemo(() => checkPortfolio(portfolio), [portfolio])
  const [busy, setBusy] = useState('')

  const run = async ({ id, make, suffix, title }: (typeof OPTIONS)[number]) => {
    setBusy(id)
    try {
      download(await make(portfolio), `${slug(portfolio.content.profile.name || portfolio.name)}${suffix}`)
      toast(`${title} downloaded`)
    } catch (error) {
      toastError(error)
    }
    setBusy('')
  }

  return (
    <Dialog title="Publish" onClose={onClose}>
      {checks.length > 0 ? (
        <section className="checks">
          <h3>Before you publish</h3>
          <ul>
            {checks.map((c, i) => (
              <li key={i} className={c.level}>
                <span>{c.message}</span>
                <button className="btn small" onClick={() => onFix(c.panel)} aria-label={`Edit: ${c.message}`}>Edit</button>
              </li>
            ))}
          </ul>
          <p className="hint">You can publish anyway.</p>
        </section>
      ) : (
        <p className="all-clear"><Icon name="check" />Everything looks complete.</p>
      )}
      <div className="options">
        {OPTIONS.map((o) => (
          <button key={o.id} onClick={() => run(o)} disabled={busy !== ''}>
            <Icon name={o.icon} />
            <strong>{busy === o.id ? 'Preparing…' : o.title}</strong>
            <span>{o.note}</span>
          </button>
        ))}
      </div>
      <details className="how">
        <summary>How do I put it online?</summary>
        <ol>
          <li>Download the website and unzip it.</li>
          <li>Drag the folder onto <a href="https://app.netlify.com/drop" target="_blank" rel="noopener">app.netlify.com/drop</a>. Your site is live in a few seconds.</li>
          <li>Prefer GitHub? Push the files to a repository, then turn on Pages in its settings.</li>
        </ol>
      </details>
    </Dialog>
  )
}

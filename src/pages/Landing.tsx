import { useMemo, useState, type CSSProperties } from 'react'
import { Brand } from '../components/Brand'
import { Preview, Thumbnail } from '../components/Preview'
import { ACCENTS, FONTS, TEMPLATES, TEMPLATE_DESIGN } from '../core/presets'
import { FONT_IDS, type Design, type FontId, type TemplateId } from '../core/model'
import { createPortfolio, sampleContent } from '../core/sample'

const content = sampleContent()
const samples = TEMPLATES.map((t) => ({ ...t, portfolio: createPortfolio(t.id, content) }))

const FAQ = [
  ['Where is my work kept?', 'In this browser, on this device. Nothing is uploaded and there is no account. Download a backup from the Publish menu to move your work to another computer.'],
  ['How do I put my site online?', 'Export a ZIP and drop it on Netlify, push it to GitHub Pages, or upload it to any web host. The export is plain HTML and CSS, so there is nothing to build.'],
  ['Can I change template later?', 'Yes, at any time. Your words and pictures stay the same and the new template arranges them. Undo brings the old one back.'],
  ['Does the contact form work?', 'Yes, once you add an endpoint from a form service such as Formspree or your own server. Without one, your site shows your email address with a copy button.'],
  ['Can I start from a résumé?', 'You can import a JSON Resume file, the open format from jsonresume.org. Your roles, education, projects and skills are filled in for you.'],
]

function Stage() {
  const [design, setDesign] = useState<Design>(TEMPLATE_DESIGN.poster)
  const change = (patch: Partial<Design>) => setDesign((d) => ({ ...d, ...patch }))
  const portfolio = useMemo(() => ({ ...samples[0].portfolio, design }), [design])

  return (
    <section className="stage" aria-label="Try it" style={{ '--stage': design.accent } as CSSProperties}>
      <div className="stage-tabs" role="group" aria-label="Template">
        {TEMPLATES.map((t) => (
          <button key={t.id} aria-pressed={design.template === t.id} onClick={() => setDesign(TEMPLATE_DESIGN[t.id as TemplateId])}>{t.name}</button>
        ))}
      </div>
      <div className="stage-frame"><Preview portfolio={portfolio} width={1280} title="Example portfolio" /></div>
      <div className="stage-controls">
        <div className="swatches" role="group" aria-label="Accent colour">
          {ACCENTS.map((c) => (
            <button key={c} aria-label={`Accent ${c}`} aria-pressed={design.accent === c} style={{ background: c }} onClick={() => change({ accent: c })} />
          ))}
        </div>
        <label>
          <span className="sr-only">Heading font</span>
          <select value={design.headingFont} onChange={(e) => change({ headingFont: e.target.value as FontId })}>
            {FONT_IDS.map((id) => <option key={id} value={id}>{FONTS[id].name}</option>)}
          </select>
        </label>
        <button className="btn small" onClick={() => change({ mode: design.mode === 'dark' ? 'light' : 'dark' })}>{design.mode === 'dark' ? 'Light' : 'Dark'}</button>
        <p>This is a real site made here, with an invented person. Scroll it, and change it.</p>
      </div>
    </section>
  )
}

export function Landing() {
  return (
    <div className="landing">
      <header className="topbar">
        <Brand />
        <nav aria-label="Main">
          <a href="#templates">Templates</a>
          <a href="#faq">Questions</a>
          <a href="#/portfolios">My portfolios</a>
          <a className="btn primary" href="#/new">Create</a>
        </nav>
      </header>

      <main>
        <div className="intro">
          <h1>Make a personal website that feels like yours</h1>
          <div>
            <p>Write about your work once. Try it in six very different designs, tune every detail while you watch, then take the files with you.</p>
            <div className="row">
              <a className="btn primary large" href="#/new">Start your portfolio</a>
              <a className="btn large" href="#templates">See the templates</a>
            </div>
          </div>
        </div>

        <Stage />

        <section className="block" id="templates">
          <div className="block-head">
            <h2>Six starting points</h2>
            <p>Each one has its own structure, not only its own colours. Everything you see can be changed.</p>
          </div>
          <ul className="gallery">
            {samples.map((t) => (
              <li key={t.id}>
                <a href={`#/new/${t.id}`}>
                  <Thumbnail portfolio={t.portfolio} />
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                  <p className="muted">{t.bestFor}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="block keep">
          <div>
            <h2>The files are yours</h2>
            <p>Export a folder of tidy HTML and CSS. It has no framework, no tracking and no link back to us, and it keeps working if this site disappears.</p>
            <p>Every site fits phones, tablets and desktops, supports keyboards and screen readers, and corrects your accent colour wherever it would be hard to read.</p>
          </div>
          <dl className="files">
            {[
              ['index.html', 'Your page, with search and sharing details'],
              ['styles.css', 'Design settings as variables at the top'],
              ['script.js', 'Menu, copy button and contact form'],
              ['assets/', 'Your pictures, resized for the web'],
              ['fonts/', 'The fonts you chose, served from your own site'],
            ].map(([file, note]) => <div key={file}><dt>{file}</dt><dd>{note}</dd></div>)}
          </dl>
        </section>

        <section className="block faq" id="faq">
          <h2>Questions</h2>
          <div>
            {FAQ.map(([question, answer]) => (
              <details key={question} name="faq">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="closing">
          <h2>Your name is enough to begin</h2>
          <a className="btn large" href="#/new">Start your portfolio</a>
        </section>
      </main>

      <footer className="site-foot">
        <p>Portfolio Studio</p>
        <p>Free and open source, under the MIT licence.</p>
      </footer>
    </div>
  )
}

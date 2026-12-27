import { FieldSet } from '../../components/Fields'
import type { Portfolio } from '../../core/model'
import type { Field } from '../../core/schema'
import { webUrl } from '../../core/url'
import { renderParts } from '../../render/document'
import { plainText } from '../../render/richtext'
import type { Edit } from './useEditor'

const FIELDS: Field[] = [
  { key: 'title', label: 'Page title', type: 'text', placeholder: 'Taken from your name and role' },
  { key: 'description', label: 'Description', type: 'area', placeholder: 'Taken from your introduction', hint: 'Around 150 characters works best.' },
  { key: 'url', label: 'Site address', type: 'url', placeholder: 'https://yourname.com', hint: 'Add this once you know where the site will live. Link previews need it to show a picture.' },
  { key: 'lang', label: 'Language code', type: 'text', placeholder: 'en', hint: 'For example en, de or pt-BR. Screen readers use it for pronunciation.' },
]

export function SettingsPanel({ portfolio, edit }: { portfolio: Portfolio; edit: Edit }) {
  const { seo, content } = portfolio
  const description = seo.description || plainText(content.profile.tagline || content.profile.bio)
  return (
    <div className="panel-body">
      <section className="group">
        <h2>Search and sharing</h2>
        <div className="search-result" aria-label="How your site may look in search results">
          <small>{webUrl(seo.url) || 'https://yourname.com'}</small>
          <strong>{renderParts(portfolio).title}</strong>
          <p>{description || 'Your introduction appears here.'}</p>
        </div>
        <FieldSet fields={FIELDS} value={seo} onChange={(key, next) => edit(`seo.${key}`, (p) => ({ ...p, seo: next }))} />
      </section>
    </div>
  )
}

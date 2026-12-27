import { textOn } from '../core/color'
import type { Portfolio } from '../core/model'
import { isEmail, webUrl } from '../core/url'
import baseCss from './base.css?raw'
import { html, raw, type Markup } from './html'
import motionCss from './motion.css?raw'
import { plainText } from './richtext'
import runtime from './runtime.js?raw'
import { createContext, type Context } from './sections'
import { TEMPLATE_RENDERERS } from './templates'
import { themeCss } from './theme'

export { runtime }

const inline: Context['asset'] = (data) => data

export interface Parts {
  title: string
  css: string
  body: string
}

/** The changeable parts of a site. The live preview patches these into a running page. */
export function renderParts(portfolio: Portfolio, asset = inline): Parts {
  const { design, content, seo } = portfolio
  const template = TEMPLATE_RENDERERS[design.template]
  const { name, role } = content.profile
  return {
    title: seo.title || [name, role].filter(Boolean).join(' – ') || 'Portfolio',
    css: [themeCss(design), baseCss, template.css, design.motion && motionCss].filter(Boolean).join('\n\n'),
    body: html`<a class="skip" href="#main">Skip to content</a>
${template.body(createContext(portfolio, asset))}`.value,
  }
}

function favicon({ content, design }: Portfolio): string {
  const letter = html`${(Array.from(content.profile.name.trim())[0] ?? 'P').toUpperCase()}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${design.accent}"/><text x="16" y="22.5" font-family="system-ui,sans-serif" font-size="19" font-weight="700" text-anchor="middle" fill="${textOn(design.accent)}">${letter}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function metadata(portfolio: Portfolio, title: string, asset: Context['asset']): Markup {
  const { content, seo } = portfolio
  const { profile, contact } = content
  const summary = plainText(profile.tagline || profile.bio)
  const description = seo.description || (summary.length > 160 ? `${summary.slice(0, 157).trimEnd()}…` : summary)
  const url = webUrl(seo.url)
  const picture = profile.photo ?? content.projects.find((p) => p.image)?.image
  const file = picture && asset(picture.src)
  const image = url && file && !file.startsWith('data:') ? new URL(file, url).href : ''
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name || undefined,
    jobTitle: profile.role || undefined,
    description: description || undefined,
    email: isEmail(contact.email) ? contact.email.trim() : undefined,
    url: url || undefined,
    image: image || undefined,
    sameAs: content.socials.map((s) => webUrl(s.url)).filter(Boolean),
  }
  return html`${description && html`<meta name="description" content="${description}">
<meta property="og:description" content="${description}">
`}<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
${url && html`<meta property="og:url" content="${url}">
<link rel="canonical" href="${url}">
`}${image && html`<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
`}<link rel="icon" href="${favicon(portfolio)}">
<script type="application/ld+json">${raw(JSON.stringify(person).replaceAll('<', '\\u003c'))}</script>`
}

interface DocumentOptions {
  asset?: Context['asset']
  /** Markup that brings in the styles. Defaults to a <style> element. */
  styles?: (css: string) => string
  /** Markup that brings in the behaviour. Defaults to an inline script. */
  script?: string
  fontCss?: string
}

/** A complete, standalone page. */
export function renderDocument(portfolio: Portfolio, options: DocumentOptions = {}): string {
  const { asset = inline, fontCss = '', styles = (css) => `<style>\n${css}\n</style>`, script = `<script>\n${runtime}</script>` } = options
  const { title, css, body } = renderParts(portfolio, asset)
  return html`<!doctype html>
<html lang="${portfolio.seo.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${metadata(portfolio, title, asset)}
${raw(styles([fontCss, css].filter(Boolean).join('\n\n')))}
</head>
<body>
${raw(body)}
${raw(script)}
</body>
</html>
`.value
}

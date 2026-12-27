import { sectionHasContent, type Article, type Image, type Portfolio, type Project, type SectionId, type SectionSetting } from '../core/model'
import { isEmail, siteLabel, webUrl } from '../core/url'
import { html, raw, type Markup } from './html'
import { richText } from './richtext'

export interface Context {
  portfolio: Portfolio
  sections: SectionSetting[]
  /** Maps an embedded asset to the address it is served from: a data URL in previews, a file path in exports. */
  asset: (data: string) => string
}

export function createContext(portfolio: Portfolio, asset: Context['asset']): Context {
  return {
    portfolio,
    asset,
    sections: portfolio.sections.filter((s) => s.visible && sectionHasContent(portfolio.content, s.id)),
  }
}

const ARROW = raw(
  '<svg class="arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
)

/** External link, or plain text when the address is missing or unsafe. */
function link(url: string, label: string | Markup, className = ''): Markup {
  const href = webUrl(url)
  return href
    ? html`<a class="${className}" href="${href}" target="_blank" rel="noopener">${label}</a>`
    : html`${label}`
}

function picture(ctx: Context, image: Image, eager = false): Markup {
  return html`<img src="${ctx.asset(image.src)}" alt="${image.alt}" width="${image.width}" height="${image.height}" ${raw(eager ? 'fetchpriority="high"' : 'loading="lazy"')} decoding="async">`
}

const range = (start: string, end: string) => [start, end].filter(Boolean).join(' – ')

const facts = (...values: string[]) => {
  const present = values.filter(Boolean)
  return present.length > 0 && html`<p class="meta">${present.map((v) => html`<span>${v}</span>`)}</p>`
}

const tags = (items: string[]) => items.length > 0 && html`<ul class="tags">${items.map((t) => html`<li>${t}</li>`)}</ul>`

/* ---------- Shared parts ---------- */

export const displayName = (ctx: Context) => ctx.portfolio.content.profile.name.trim() || 'Your name'

export function nav(ctx: Context): Markup {
  return html`<nav id="site-nav" class="site-nav" aria-label="Sections">${ctx.sections.map((s) => html`<a href="#${s.id}">${s.title}</a>`)}</nav>`
}

export function header(ctx: Context): Markup {
  return html`<header class="site-header">
<a class="brand" href="#top">${displayName(ctx)}</a>
${ctx.sections.length > 0 && html`<button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
${nav(ctx)}`}
</header>`
}

export function footer(ctx: Context): Markup {
  return html`<footer class="site-footer">
<p>© ${new Date().getFullYear()} ${displayName(ctx)}</p>
<a href="#top">Back to top</a>
</footer>`
}

export function status(ctx: Context): Markup | false {
  const { status } = ctx.portfolio.content.profile
  return Boolean(status) && html`<p class="status">${status}</p>`
}

export function portrait(ctx: Context): Markup | null {
  const { photo } = ctx.portfolio.content.profile
  return photo && html`<div class="portrait">${picture(ctx, photo, true)}</div>`
}

export function actions(ctx: Context): Markup {
  const { profile, contact } = ctx.portfolio.content
  const has = (id: SectionId) => ctx.sections.some((s) => s.id === id)
  return html`<div class="actions">
${has('projects') && html`<a class="button" href="#projects">See my work</a>`}
${isEmail(contact.email) && html`<a class="button quiet" href="mailto:${contact.email.trim()}">Email me</a>`}
${profile.resume && html`<a class="button quiet" href="${ctx.asset(profile.resume.data)}" download="${profile.resume.name}">Résumé</a>`}
</div>`
}

export function socials(ctx: Context): Markup | false {
  const links = ctx.portfolio.content.socials.filter((s) => webUrl(s.url))
  return (
    links.length > 0 &&
    html`<ul class="socials">${links.map((s) => html`<li>${link(s.url, html`${s.label || siteLabel(s.url)}${ARROW}`)}</li>`)}</ul>`
  )
}

/* ---------- Sections ---------- */

function project(ctx: Context, p: Project): Markup {
  const main = webUrl(p.liveUrl) || webUrl(p.repoUrl)
  const cover = p.image
    ? picture(ctx, p.image)
    : html`<span class="cover-letter">${Array.from(p.title.trim())[0]?.toUpperCase()}</span>`
  return html`<article class="project${p.image ? '' : ' no-image'}">
<div class="cover"${raw(p.image ? '' : ' aria-hidden="true"')}>${cover}</div>
<div class="project-text">
<h3>${main ? link(main, p.title) : p.title}</h3>
${facts(p.role, p.year)}
<div class="prose">${richText(p.summary)}</div>
${tags(p.tags)}
${(webUrl(p.liveUrl) || webUrl(p.repoUrl)) && html`<p class="links">
${webUrl(p.liveUrl) && link(p.liveUrl, html`Visit<span class="sr-only"> ${p.title}</span>${ARROW}`)}
${webUrl(p.repoUrl) && link(p.repoUrl, html`Source<span class="sr-only"> for ${p.title}</span>${ARROW}`)}
</p>`}
</div>
</article>`
}

function article(ctx: Context, a: Article): Markup {
  return html`<article class="post${a.image ? ' has-image' : ''}">
${a.image && html`<div class="cover">${picture(ctx, a.image)}</div>`}
<div>
<h3>${link(a.url, a.title)}</h3>
${facts(a.date)}
${a.excerpt && html`<div class="prose">${richText(a.excerpt)}</div>`}
</div>
</article>`
}

function contact(ctx: Context): Markup {
  const { message, email, phone, formEndpoint } = ctx.portfolio.content.contact
  const { location } = ctx.portfolio.content.profile
  const endpoint = webUrl(formEndpoint)
  return html`<div class="contact-grid">
<div class="contact-text">
${message && html`<div class="invitation">${richText(message)}</div>`}
${isEmail(email) && html`<p class="email"><a href="mailto:${email.trim()}">${email.trim()}</a><button class="copy" type="button" data-copy="${email.trim()}">Copy</button></p>`}
${(phone || location) && html`<p class="meta">${phone && html`<span><a href="tel:${phone.replace(/[^\d+]/g, '')}">${phone}</a></span>`}${location && html`<span>${location}</span>`}</p>`}
${socials(ctx)}
</div>
${endpoint && html`<form class="contact-form" action="${endpoint}" method="post">
<label>Name<input name="name" autocomplete="name" required></label>
<label>Email<input name="email" type="email" autocomplete="email" required></label>
<label>Message<textarea name="message" rows="5" required></textarea></label>
<button class="button" type="submit">Send message</button>
<p class="form-status" role="status"></p>
</form>`}
</div>`
}

const BODY: Record<SectionId, (ctx: Context) => Markup> = {
  about: (ctx) => html`<div class="prose lead">${richText(ctx.portfolio.content.profile.bio)}</div>`,

  projects: (ctx) => {
    const { content, design } = ctx.portfolio
    return html`<div class="projects-${design.projects}">${content.projects.filter((p) => p.title).map((p) => project(ctx, p))}</div>`
  },

  experience: (ctx) => {
    const { content, design } = ctx.portfolio
    return html`<ol class="entries ${design.experience}">${content.experience
      .filter((e) => e.role || e.company)
      .map(
        (e) => html`<li class="entry">
<p class="when">${range(e.start, e.end)}</p>
<div>
<h3>${e.role || e.company}</h3>
${((e.role && e.company) || e.location) && html`<p class="meta">${e.role && e.company && html`<span>${link(e.url, e.company)}</span>`}${e.location && html`<span>${e.location}</span>`}</p>`}
<div class="prose">${richText(e.summary)}</div>
</div>
</li>`,
      )}</ol>`
  },

  education: (ctx) =>
    html`<ol class="entries rows">${ctx.portfolio.content.education
      .filter((e) => e.degree || e.school)
      .map(
        (e) => html`<li class="entry">
<p class="when">${range(e.start, e.end)}</p>
<div>
<h3>${e.degree || e.school}</h3>
${facts(e.degree ? e.school : '')}
<div class="prose">${richText(e.details)}</div>
</div>
</li>`,
      )}</ol>`,

  skills: (ctx) => {
    const { content, design } = ctx.portfolio
    return html`<div class="skills-${design.skills}">${content.skills
      .filter((s) => s.name || s.items.length)
      .map(
        (s) => html`<div class="skill">
${s.name && html`<h3>${s.name}</h3>`}
${s.description && html`<p>${s.description}</p>`}
${design.skills === 'tags' ? tags(s.items) : s.items.length > 0 && html`<ul class="plain">${s.items.map((i) => html`<li>${i}</li>`)}</ul>`}
</div>`,
      )}</div>`
  },

  achievements: (ctx) =>
    html`<ol class="entries rows">${ctx.portfolio.content.achievements
      .filter((a) => a.title)
      .map(
        (a) => html`<li class="entry">
<p class="when">${a.year}</p>
<div>
<h3>${link(a.url, a.title)}</h3>
${facts(a.issuer)}
${a.description && html`<div class="prose">${richText(a.description)}</div>`}
</div>
</li>`,
      )}</ol>`,

  writing: (ctx) =>
    html`<div class="posts">${ctx.portfolio.content.writing.filter((a) => a.title).map((a) => article(ctx, a))}</div>`,

  contact,
}

export const sections = (ctx: Context): Markup[] =>
  ctx.sections.map(
    ({ id, title }) => html`<section id="${id}" class="section ${id}" aria-labelledby="${id}-title">
<h2 id="${id}-title">${title}</h2>
<div class="section-body">${BODY[id](ctx)}</div>
</section>`,
  )

import type { TemplateId } from '../core/model'
import { html, raw, type Markup } from './html'
import { actions, displayName, footer, header, nav, portrait, sections, socials, status, type Context } from './sections'
import asideCss from './templates/aside.css?raw'
import folioCss from './templates/folio.css?raw'
import indexCss from './templates/index.css?raw'
import noteCss from './templates/note.css?raw'
import posterCss from './templates/poster.css?raw'
import tilesCss from './templates/tiles.css?raw'

interface Template {
  css: string
  body: (ctx: Context) => Markup
}

const role = (ctx: Context) => {
  const { role } = ctx.portfolio.content.profile
  return Boolean(role) && html`<p class="role">${role}</p>`
}
const tagline = (ctx: Context) => {
  const { tagline } = ctx.portfolio.content.profile
  return Boolean(tagline) && html`<p class="tagline">${tagline}</p>`
}
const name = (ctx: Context) => html`<h1>${displayName(ctx)}</h1>`

const page = (ctx: Context, hero: Markup) => html`${header(ctx)}
<main id="main">
${hero}
${sections(ctx)}
</main>
${footer(ctx)}`

/** Width of the longest word in em, so Poster can size the name to the edge of the page. */
function longestWord(text: string): number {
  const width = (word: string) =>
    Array.from(word).reduce((sum, c) => sum + (/[mwMW]/.test(c) ? 0.92 : /[ilj.,'’I-]/.test(c) ? 0.34 : /\p{Lu}/u.test(c) ? 0.73 : 0.61), 0)
  return Math.max(...text.split(/\s+/).map(width), 1.5)
}

export const TEMPLATE_RENDERERS: Record<TemplateId, Template> = {
  index: {
    css: indexCss,
    body: (ctx) =>
      page(ctx, html`<div class="hero" id="top">
<div class="hero-side">${role(ctx)}${status(ctx)}</div>
<div class="hero-main">${name(ctx)}${tagline(ctx)}${actions(ctx)}</div>
${portrait(ctx)}
</div>`),
  },
  folio: {
    css: folioCss,
    body: (ctx) =>
      page(ctx, html`<div class="hero${ctx.portfolio.content.profile.photo ? '' : ' no-portrait'}" id="top">
<div class="hero-main">${role(ctx)}${name(ctx)}${tagline(ctx)}${status(ctx)}${actions(ctx)}</div>
${portrait(ctx)}
</div>`),
  },
  aside: {
    css: asideCss,
    body: (ctx) => html`<div class="frame" id="top">
<header class="side">
<div>${portrait(ctx)}${name(ctx)}${role(ctx)}${tagline(ctx)}${status(ctx)}</div>
${nav(ctx)}
<div>${actions(ctx)}${socials(ctx)}</div>
</header>
<div class="side-content">
<main id="main">${sections(ctx)}</main>
${footer(ctx)}
</div>
</div>`,
  },
  tiles: {
    css: tilesCss,
    body: (ctx) => {
      const { photo, location } = ctx.portfolio.content.profile
      const availability = status(ctx)
      return page(ctx, html`<div class="hero${photo ? '' : ' no-portrait'}" id="top">
<div class="tile intro">${role(ctx)}${name(ctx)}${tagline(ctx)}${actions(ctx)}</div>
${portrait(ctx)}
${(location || availability) && html`<div class="tile place">${availability}${location && html`<p class="location">${location}</p>`}</div>`}
${socials(ctx) && html`<div class="tile elsewhere">${socials(ctx)}</div>`}
</div>`)
    },
  },
  poster: {
    css: posterCss,
    body: (ctx) =>
      page(ctx, html`<div class="hero" id="top"${raw(` style="--word: ${longestWord(displayName(ctx)).toFixed(2)}; --lines: ${Math.max(1, displayName(ctx).split(/\s+/).length * 0.8).toFixed(1)}"`)}>
${name(ctx)}
<div class="hero-foot">${portrait(ctx)}<div>${role(ctx)}${tagline(ctx)}</div><div>${status(ctx)}${actions(ctx)}</div></div>
</div>`),
  },
  note: {
    css: noteCss,
    body: (ctx) =>
      page(ctx, html`<div class="hero" id="top">${portrait(ctx)}${name(ctx)}${role(ctx)}${tagline(ctx)}${status(ctx)}${actions(ctx)}</div>`),
  },
}

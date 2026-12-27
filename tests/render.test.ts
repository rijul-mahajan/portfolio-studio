import { describe, expect, it } from 'vitest'
import { contrast } from '../src/core/color'
import { MODES, PROJECT_LAYOUTS, TEMPLATE_IDS, TONES } from '../src/core/model'
import { ACCENTS } from '../src/core/presets'
import { createPortfolio, sampleContent } from '../src/core/sample'
import { siteFiles, slug } from '../src/export/zip'
import { renderDocument } from '../src/render/document'
import { richText } from '../src/render/richtext'
import { palette } from '../src/render/theme'
import { strFromU8 } from 'fflate'

const HOSTILE = `"><img src=x onerror=alert(1)><script>alert(1)</script>`

describe('renderDocument', () => {
  it.each(TEMPLATE_IDS)('%s renders every filled section once', (id) => {
    const page = renderDocument(createPortfolio(id, sampleContent()))
    for (const section of ['about', 'projects', 'experience', 'skills', 'education', 'achievements', 'writing', 'contact'])
      expect(page.split(`id="${section}"`)).toHaveLength(2)
    expect(page.match(/<h1/g)).toHaveLength(1)
    expect(page).not.toMatch(/undefined|\[object|>null|>false/)
  })

  it.each(TEMPLATE_IDS)('%s renders with no content at all', (id) => {
    const page = renderDocument(createPortfolio(id))
    expect(page).toContain('Your name')
    expect(page).not.toContain('<section')
  })

  it.each(TEMPLATE_IDS)('%s escapes hostile text in every field', (id) => {
    const fill = (v: unknown): unknown =>
      typeof v === 'string' ? HOSTILE : Array.isArray(v) ? v.map(fill)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'src' ? 'data:image/png;base64,' : fill(x)])) : v
    const p = createPortfolio(id, fill(sampleContent()) as never)
    p.seo = { title: HOSTILE, description: HOSTILE, url: HOSTILE, lang: 'en' }
    p.sections = p.sections.map((s) => ({ ...s, title: HOSTILE }))
    const page = renderDocument(p)
    expect(page).not.toContain('<img src=x')
    expect(page).not.toContain('<script>alert')
  })

  it('drops unsafe links and shows a form only with a valid endpoint', () => {
    const p = createPortfolio('index', sampleContent())
    p.content.projects[0].liveUrl = 'javascript:alert(1)'
    expect(renderDocument(p)).not.toContain('javascript:')
    expect(renderDocument(p)).not.toContain('<form')
    p.content.contact.formEndpoint = 'https://formspree.io/f/abc'
    expect(renderDocument(p)).toContain('action="https://formspree.io/f/abc"')
  })

  it('leaves out hidden sections and follows the chosen order', () => {
    const p = createPortfolio('note', sampleContent())
    p.sections = [...p.sections].reverse().map((s) => ({ ...s, visible: s.id !== 'skills' }))
    const page = renderDocument(p)
    expect(page).not.toContain('id="skills"')
    expect(page.indexOf('id="contact"')).toBeLessThan(page.indexOf('id="about"'))
  })
})

describe('theme', () => {
  it('keeps text readable for every tone, mode and accent', () => {
    for (const tone of TONES) for (const mode of MODES.slice(0, 2) as ('light' | 'dark')[])
      for (const accent of [...ACCENTS, '#ffffff', '#000000', '#ffff00', '#0000ff']) {
        const c = palette({ ...createPortfolio('index').design, tone, accent }, mode)
        expect(contrast(c.ink, c.bg)).toBeGreaterThan(7)
        for (const bg of [c.bg, c.surface]) expect(contrast(c.muted, bg)).toBeGreaterThanOrEqual(4.5)
        for (const bg of [c.bg, c.surface, c.tint]) expect(contrast(c['accent-ink'], bg)).toBeGreaterThanOrEqual(4.5)
        expect(contrast(c['on-accent'], c.accent)).toBeGreaterThanOrEqual(4.5)
      }
  })
})

describe('richText', () => {
  it('formats paragraphs, bullets, bold and links', () => {
    expect(richText('Hi **you**\n- one\n- [two](example.com/?a=1&b=2)').value).toBe(
      '<p>Hi <strong>you</strong></p><ul><li>one</li><li><a href="https://example.com/?a=1&amp;b=2" target="_blank" rel="noopener">two</a></li></ul>',
    )
  })
  it('leaves unsafe links as text', () => {
    expect(richText('[x](javascript:alert`1`)').value).not.toContain('<a')
  })
})

describe('siteFiles', () => {
  it('writes separate assets that the page refers to', async () => {
    const p = createPortfolio('tiles', sampleContent())
    p.design.projects = PROJECT_LAYOUTS[0]
    p.content.profile.resume = { name: 'cv.pdf', data: `data:application/pdf;base64,${btoa('%PDF')}` }
    p.content.profile.name = 'Łukasz Żak'
    p.seo.url = 'https://lukasz.example'
    const files = await siteFiles(p, async () => new Uint8Array([1]))
    const page = strFromU8((files['index.html']) as Uint8Array)
    const css = strFromU8(files['styles.css'] as Uint8Array)
    expect(page).not.toContain('data:image/webp')
    expect(page).toContain('content="https://lukasz.example/assets/')
    for (const path of Object.keys(files).filter((f) => f.startsWith('assets/'))) expect(page).toContain(path)
    for (const path of Object.keys(files).filter((f) => f.startsWith('fonts/'))) expect(css).toContain(path)
    expect(Object.keys(files).some((f) => f.includes('latin-ext'))).toBe(true)
    expect(files['assets/resume.pdf']).toBeDefined()
  })
  it('makes safe file names', () => {
    expect(slug('Élodie O’Neil')).toBe('elodie-o-neil')
    expect(slug('Łucja Ødegård')).toBe('lucja-odegard')
    expect(slug('李')).toBe('portfolio')
  })
})

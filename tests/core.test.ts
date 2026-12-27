import { describe, expect, it } from 'vitest'
import { checkPortfolio } from '../src/core/checks'
import { commit, redo, startHistory, undo } from '../src/core/history'
import { fromJsonResume, isJsonResume } from '../src/core/jsonresume'
import { SECTION_IDS } from '../src/core/model'
import { normalizePortfolio } from '../src/core/normalize'
import { createPortfolio, sampleContent } from '../src/core/sample'
import { siteLabel, webUrl } from '../src/core/url'

describe('normalizePortfolio', () => {
  it('keeps a valid portfolio unchanged', () => {
    const p = JSON.parse(JSON.stringify(createPortfolio('folio', sampleContent())))
    const strip = (v: unknown) => JSON.parse(JSON.stringify(v, (k, x) => (k === 'id' ? undefined : x)))
    expect(strip(normalizePortfolio(p))).toEqual(strip(p))
  })
  it.each([null, 7, [], 'x', { content: { projects: [null, 3] }, design: { scale: 99, accent: 'red;}' }, sections: [{ id: 'nope' }, { id: 'about' }, { id: 'about' }] }])(
    'repairs %j',
    (input) => {
      const p = normalizePortfolio(input)
      expect(p.sections.map((s) => s.id).sort()).toEqual([...SECTION_IDS].sort())
      expect(p.design.accent).toMatch(/^#[\da-f]{6}$/)
      expect(p.design.scale).toBeLessThanOrEqual(1.3)
    },
  )
  it('refuses images that are not embedded data', () => {
    const p = normalizePortfolio({ content: { profile: { photo: { src: 'https://tracker.example/x.png' } } } })
    expect(p.content.profile.photo).toBeNull()
  })
})

describe('history', () => {
  it('groups fast edits to one field and separates others', () => {
    let h = startHistory('')
    h = commit(h, 'a', 'name', 1000)
    h = commit(h, 'ab', 'name', 1200)
    h = commit(h, 'ab!', 'role', 1300)
    expect(undo(h).present).toBe('ab')
    expect(undo(undo(h)).present).toBe('')
    expect(redo(undo(h)).present).toBe('ab!')
    expect(undo(startHistory('x')).present).toBe('x')
  })
})

describe('webUrl', () => {
  it.each([
    ['example.com', 'https://example.com/'], ['http://a.co/x', 'http://a.co/x'], ['example.com:8080', 'https://example.com:8080/'],
    ['javascript:alert(1)//a.b', ''], ['data:text/html,x.y', ''], ['hello', ''], ['a b.com', ''], ['', ''],
  ])('%s → %s', (input, output) => expect(webUrl(input)).toBe(output))
  it('names known sites', () => {
    expect(siteLabel('https://www.linkedin.com/in/x')).toBe('LinkedIn')
    expect(siteLabel('netflix.com')).toBe('netflix.com')
  })
})

describe('checkPortfolio', () => {
  it('reports nothing for finished content', () => expect(checkPortfolio(createPortfolio('index', sampleContent()))).toEqual([]))
  it('finds missing basics and broken links', () => {
    const p = createPortfolio('index', sampleContent())
    p.content.profile.name = ''
    p.content.projects[0].liveUrl = 'nope'
    expect(checkPortfolio(p).filter((c) => c.level === 'fix').map((c) => c.panel)).toEqual(['profile', 'projects'])
  })
})

describe('JSON Resume', () => {
  it('maps the standard fields', () => {
    const resume = {
      basics: { name: 'Jo', label: 'Dev', email: 'jo@example.com', profiles: [{ network: 'GitHub', url: 'https://github.com/jo' }] },
      work: [{ name: 'Acme', position: 'Engineer', startDate: '2020-01-01', highlights: ['Shipped'] }],
      skills: [{ name: 'Web', keywords: ['CSS'] }],
    }
    expect(isJsonResume(resume)).toBe(true)
    const c = fromJsonResume(resume)
    expect(c.profile.name).toBe('Jo')
    expect(c.experience[0]).toMatchObject({ company: 'Acme', start: '2020', end: 'Present', summary: '- Shipped' })
    expect(c.skills[0].items).toEqual(['CSS'])
  })
})

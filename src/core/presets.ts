import type { Design, FontId, TemplateId } from './model'

const base = { scale: 1, spacing: 1, motion: true } as const

/** The look each template ships with. Choosing a template applies these; users can then change any of them. */
export const TEMPLATE_DESIGN: Record<TemplateId, Design> = {
  index: {
    ...base, template: 'index', mode: 'light', tone: 'white', accent: '#d62f12',
    headingFont: 'instrument-sans', bodyFont: 'instrument-sans', radius: 0,
    projects: 'list', experience: 'rows', skills: 'columns',
  },
  folio: {
    ...base, template: 'folio', mode: 'light', tone: 'slate', accent: '#2747c7',
    headingFont: 'newsreader', bodyFont: 'hanken-grotesk', radius: 2,
    projects: 'showcase', experience: 'rows', skills: 'columns',
  },
  aside: {
    ...base, template: 'aside', mode: 'dark', tone: 'slate', accent: '#8fb8ff',
    headingFont: 'geist', bodyFont: 'geist', radius: 10,
    projects: 'list', experience: 'timeline', skills: 'tags',
  },
  tiles: {
    ...base, template: 'tiles', mode: 'light', tone: 'moss', accent: '#1f6b4a',
    headingFont: 'figtree', bodyFont: 'figtree', radius: 26,
    projects: 'grid', experience: 'rows', skills: 'tags',
  },
  poster: {
    ...base, template: 'poster', mode: 'light', tone: 'white', accent: '#ff5a1f',
    headingFont: 'archivo', bodyFont: 'archivo', radius: 0,
    projects: 'showcase', experience: 'rows', skills: 'columns',
  },
  note: {
    ...base, template: 'note', mode: 'auto', tone: 'stone', accent: '#a63d5c',
    headingFont: 'source-serif-4', bodyFont: 'source-serif-4', radius: 6,
    projects: 'list', experience: 'rows', skills: 'tags',
  },
}

export const TEMPLATES: { id: TemplateId; name: string; description: string; bestFor: string }[] = [
  { id: 'index', name: 'Index', description: 'A ruled grid with labels on the left and everything in its place.', bestFor: 'Designers, architects, anyone with a long list of work' },
  { id: 'folio', name: 'Folio', description: 'Serif headlines and large alternating images, paced like a magazine.', bestFor: 'Visual work and case studies' },
  { id: 'aside', name: 'Aside', description: 'Your introduction stays in view while the work scrolls beside it.', bestFor: 'Developers and engineers' },
  { id: 'tiles', name: 'Tiles', description: 'Rounded panels that put the essentials on one screen.', bestFor: 'Students, generalists and makers' },
  { id: 'poster', name: 'Poster', description: 'Your name, edge to edge, on a field of colour.', bestFor: 'People who want to be remembered' },
  { id: 'note', name: 'Note', description: 'One quiet column that reads like a letter.', bestFor: 'Writers, researchers and minimalists' },
]

export const FONTS: Record<FontId, { name: string; stack: string }> = {
  'instrument-sans': { name: 'Instrument Sans', stack: 'sans-serif' },
  'hanken-grotesk': { name: 'Hanken Grotesk', stack: 'sans-serif' },
  geist: { name: 'Geist', stack: 'sans-serif' },
  'schibsted-grotesk': { name: 'Schibsted Grotesk', stack: 'sans-serif' },
  figtree: { name: 'Figtree', stack: 'sans-serif' },
  archivo: { name: 'Archivo', stack: 'sans-serif' },
  newsreader: { name: 'Newsreader', stack: 'Georgia, serif' },
  'source-serif-4': { name: 'Source Serif 4', stack: 'Georgia, serif' },
  'jetbrains-mono': { name: 'JetBrains Mono', stack: 'ui-monospace, monospace' },
}

export const ACCENTS = ['#d62f12', '#ff5a1f', '#c98a00', '#1f6b4a', '#0f7c8a', '#2747c7', '#6b4fc8', '#a63d5c', '#1c1c1c']

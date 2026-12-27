import {
  defaultSections,
  emptyContent,
  EXPERIENCE_LAYOUTS,
  FONT_IDS,
  MODES,
  PROJECT_LAYOUTS,
  SECTION_IDS,
  SKILL_LAYOUTS,
  TEMPLATE_IDS,
  TONES,
  uid,
  type Content,
  type Design,
  type FileAsset,
  type Image,
  type Portfolio,
} from './model'
import { LIST_KEYS, LISTS, RECORD_FIELDS, type Field } from './schema'
import { TEMPLATE_DESIGN } from './presets'

type Dict = Record<string, unknown>

const dict = (v: unknown): Dict => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Dict) : {})
const text = (v: unknown): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const oneOf = <T extends string>(options: readonly T[], v: unknown, fallback: T): T =>
  options.includes(v as T) ? (v as T) : fallback
const within = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback

function image(v: unknown): Image | null {
  const raw = dict(v)
  const src = text(raw.src)
  if (!/^data:image\/[a-z+.-]+[;,]/i.test(src)) return null
  return {
    src,
    width: Math.round(within(raw.width, 1, 20000, 1600)),
    height: Math.round(within(raw.height, 1, 20000, 1000)),
    alt: text(raw.alt),
  }
}

function pdf(v: unknown): FileAsset | null {
  const raw = dict(v)
  const data = text(raw.data)
  return data.startsWith('data:application/pdf') ? { name: text(raw.name) || 'resume.pdf', data } : null
}

function record(fields: Field[], v: unknown): Dict {
  const raw = dict(v)
  return Object.fromEntries(
    fields.map(({ key, type }) => {
      if (type === 'image') return [key, image(raw[key])]
      if (type === 'pdf') return [key, pdf(raw[key])]
      if (type === 'tags') return [key, list(raw[key]).map(text).filter(Boolean)]
      return [key, text(raw[key])]
    }),
  )
}

export function normalizeContent(v: unknown): Content {
  const raw = dict(v)
  const content = emptyContent() as unknown as Dict
  content.profile = record(RECORD_FIELDS.profile, raw.profile)
  content.contact = record(RECORD_FIELDS.contact, raw.contact)
  for (const key of LIST_KEYS) {
    content[key] = list(raw[key]).map((item) => ({ id: uid(), ...record(LISTS[key].fields, item) }))
  }
  return content as unknown as Content
}

function normalizeDesign(v: unknown): Design {
  const raw = dict(v)
  const template = oneOf(TEMPLATE_IDS, raw.template, 'index')
  const base = TEMPLATE_DESIGN[template]
  return {
    template,
    mode: oneOf(MODES, raw.mode, base.mode),
    tone: oneOf(TONES, raw.tone, base.tone),
    accent: /^#[\da-f]{6}$/i.test(text(raw.accent)) ? text(raw.accent) : base.accent,
    headingFont: oneOf(FONT_IDS, raw.headingFont, base.headingFont),
    bodyFont: oneOf(FONT_IDS, raw.bodyFont, base.bodyFont),
    scale: within(raw.scale, 0.8, 1.3, base.scale),
    spacing: within(raw.spacing, 0.6, 1.4, base.spacing),
    radius: within(raw.radius, 0, 32, base.radius),
    projects: oneOf(PROJECT_LAYOUTS, raw.projects, base.projects),
    experience: oneOf(EXPERIENCE_LAYOUTS, raw.experience, base.experience),
    skills: oneOf(SKILL_LAYOUTS, raw.skills, base.skills),
    motion: typeof raw.motion === 'boolean' ? raw.motion : base.motion,
  }
}

/** Turns untrusted JSON into a complete portfolio. Anything missing or malformed gets a safe default. */
export function normalizePortfolio(v: unknown): Portfolio {
  const raw = dict(v)
  const seo = dict(raw.seo)
  const saved = list(raw.sections)
    .map(dict)
    .filter((s, i, all) => SECTION_IDS.includes(s.id as never) && all.findIndex((o) => o.id === s.id) === i)
  const defaults = defaultSections()
  const sections = [
    ...saved.map((s) => {
      const base = defaults.find((d) => d.id === s.id)!
      return { id: base.id, title: text(s.title) || base.title, visible: s.visible !== false }
    }),
    ...defaults.filter((d) => !saved.some((s) => s.id === d.id)),
  ]
  const content = normalizeContent(raw.content)
  const now = Date.now()
  return {
    id: text(raw.id) || uid(),
    name: text(raw.name) || content.profile.name || 'Untitled portfolio',
    createdAt: within(raw.createdAt, 0, now, now),
    updatedAt: within(raw.updatedAt, 0, now, now),
    content,
    design: normalizeDesign(raw.design),
    sections,
    seo: {
      title: text(seo.title),
      description: text(seo.description),
      url: text(seo.url),
      lang: /^[a-z]{2,3}(-[a-z\d]{2,8})*$/i.test(text(seo.lang)) ? text(seo.lang) : 'en',
    },
  }
}

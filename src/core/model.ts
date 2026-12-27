export interface Image {
  src: string
  width: number
  height: number
  alt: string
}

export interface FileAsset {
  name: string
  data: string
}

export interface Profile {
  name: string
  role: string
  tagline: string
  location: string
  status: string
  photo: Image | null
  bio: string
  resume: FileAsset | null
}

export interface Contact {
  message: string
  email: string
  phone: string
  formEndpoint: string
}

export interface Project {
  id: string
  title: string
  summary: string
  role: string
  year: string
  tags: string[]
  image: Image | null
  liveUrl: string
  repoUrl: string
}

export interface Experience {
  id: string
  role: string
  company: string
  url: string
  start: string
  end: string
  location: string
  summary: string
}

export interface Education {
  id: string
  degree: string
  school: string
  start: string
  end: string
  details: string
}

export interface Skill {
  id: string
  name: string
  description: string
  items: string[]
}

export interface Achievement {
  id: string
  title: string
  issuer: string
  year: string
  url: string
  description: string
}

export interface Article {
  id: string
  title: string
  date: string
  excerpt: string
  url: string
  image: Image | null
}

export interface Social {
  id: string
  label: string
  url: string
}

export interface Content {
  profile: Profile
  contact: Contact
  projects: Project[]
  experience: Experience[]
  education: Education[]
  skills: Skill[]
  achievements: Achievement[]
  writing: Article[]
  socials: Social[]
}

export const SECTION_IDS = [
  'about',
  'projects',
  'experience',
  'skills',
  'education',
  'achievements',
  'writing',
  'contact',
] as const
export type SectionId = (typeof SECTION_IDS)[number]

export interface SectionSetting {
  id: SectionId
  title: string
  visible: boolean
}

export const TEMPLATE_IDS = ['index', 'folio', 'aside', 'tiles', 'poster', 'note'] as const
export type TemplateId = (typeof TEMPLATE_IDS)[number]

export const MODES = ['light', 'dark', 'auto'] as const
export const TONES = ['white', 'stone', 'slate', 'moss', 'blush'] as const
export const FONT_IDS = [
  'instrument-sans',
  'hanken-grotesk',
  'geist',
  'schibsted-grotesk',
  'figtree',
  'archivo',
  'newsreader',
  'source-serif-4',
  'jetbrains-mono',
] as const
export const PROJECT_LAYOUTS = ['grid', 'list', 'showcase'] as const
export const EXPERIENCE_LAYOUTS = ['rows', 'timeline'] as const
export const SKILL_LAYOUTS = ['columns', 'tags'] as const

export type FontId = (typeof FONT_IDS)[number]

export interface Design {
  template: TemplateId
  mode: (typeof MODES)[number]
  tone: (typeof TONES)[number]
  accent: string
  headingFont: FontId
  bodyFont: FontId
  /** Multiplier on heading sizes. */
  scale: number
  /** Multiplier on vertical rhythm. */
  spacing: number
  /** Corner radius in px. */
  radius: number
  projects: (typeof PROJECT_LAYOUTS)[number]
  experience: (typeof EXPERIENCE_LAYOUTS)[number]
  skills: (typeof SKILL_LAYOUTS)[number]
  motion: boolean
}

export interface Seo {
  title: string
  description: string
  url: string
  lang: string
}

export interface Portfolio {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  content: Content
  design: Design
  sections: SectionSetting[]
  seo: Seo
}

export const SECTION_TITLES: Record<SectionId, string> = {
  about: 'About',
  projects: 'Selected work',
  experience: 'Experience',
  skills: 'Skills',
  education: 'Education',
  achievements: 'Recognition',
  writing: 'Writing',
  contact: 'Contact',
}

export const uid = () => crypto.randomUUID()

export const emptyContent = (): Content => ({
  profile: { name: '', role: '', tagline: '', location: '', status: '', photo: null, bio: '', resume: null },
  contact: { message: '', email: '', phone: '', formEndpoint: '' },
  projects: [],
  experience: [],
  education: [],
  skills: [],
  achievements: [],
  writing: [],
  socials: [],
})

export const defaultSections = (): SectionSetting[] =>
  SECTION_IDS.map((id) => ({ id, title: SECTION_TITLES[id], visible: true }))

/** Whether a section has anything to show. Empty sections are left out of the generated site. */
export function sectionHasContent(content: Content, id: SectionId): boolean {
  switch (id) {
    case 'about':
      return Boolean(content.profile.bio.trim())
    case 'contact': {
      const { message, email, phone, formEndpoint } = content.contact
      return Boolean(message || email || phone || formEndpoint || content.socials.some((s) => s.url))
    }
    case 'skills':
      return content.skills.some((s) => s.name || s.items.length)
    case 'experience':
      return content.experience.some((e) => e.role || e.company)
    case 'education':
      return content.education.some((e) => e.degree || e.school)
    default:
      return content[id].some((item) => item.title)
  }
}

import { sectionHasContent, type Portfolio, type SectionId } from './model'
import { LIST_KEYS, LISTS, type ListKey } from './schema'
import { isEmail, webUrl } from './url'

export type Panel = SectionId | 'profile'
export interface Check {
  level: 'fix' | 'improve'
  message: string
  panel: Panel
}

const panelOf = (key: ListKey): Panel => (key === 'socials' ? 'contact' : key)

/** Everything worth knowing before publishing. "fix" items leave something visibly broken or missing. */
export function checkPortfolio({ content, sections }: Portfolio): Check[] {
  const { profile, contact } = content
  const out: Check[] = []
  const add = (level: Check['level'], panel: Panel, message: string) => out.push({ level, panel, message })

  if (!profile.name.trim()) add('fix', 'profile', 'Add your name.')
  if (!profile.role.trim()) add('improve', 'profile', 'Add your role so visitors know what you do.')
  if (!profile.tagline.trim()) add('improve', 'profile', 'Write a short introduction.')
  if (profile.photo && !profile.photo.alt.trim()) add('improve', 'profile', 'Describe your photo for people using screen readers.')

  if (contact.email && !isEmail(contact.email)) add('fix', 'contact', 'Your email address looks incomplete.')
  if (contact.formEndpoint && !webUrl(contact.formEndpoint)) add('fix', 'contact', 'The contact form endpoint is not a valid link.')
  if (!contact.email && !contact.formEndpoint && !content.socials.some((s) => webUrl(s.url)))
    add('fix', 'contact', 'Add an email, form or link so people can reach you.')

  for (const key of LIST_KEYS) {
    const { fields, noun, title } = LISTS[key]
    for (const item of content[key]) {
      const values = item as unknown as Record<string, unknown>
      const name = String(values[title] || `Untitled ${noun}`)
      for (const field of fields) {
        const value = values[field.key]
        if (field.type === 'url' && value && !webUrl(String(value)))
          add('fix', panelOf(key), `“${name}” has a link that does not work: ${field.label.toLowerCase()}.`)
        if (field.type === 'image' && value && !(value as { alt: string }).alt.trim())
          add('improve', panelOf(key), `Describe the image for “${name}”.`)
      }
    }
  }

  if (sections.some((s) => s.id === 'projects' && s.visible) && !sectionHasContent(content, 'projects'))
    add('improve', 'projects', 'Add at least one project.')
  return out
}

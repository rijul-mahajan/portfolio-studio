import type { Content, SectionId } from './model'

/**
 * One description of every editable field. It drives the editor forms, the
 * blank item for "Add", and the validation of imported files.
 */
export type FieldType = 'text' | 'area' | 'url' | 'email' | 'tags' | 'image' | 'pdf'

export interface Field {
  key: string
  label: string
  type: FieldType
  placeholder?: string
  hint?: string
  half?: boolean
}

export type ListKey = 'projects' | 'experience' | 'education' | 'skills' | 'achievements' | 'writing' | 'socials'
export type RecordKey = 'profile' | 'contact'

export interface ListSchema {
  noun: string
  empty: string
  title: string
  subtitle?: string
  fields: Field[]
}

const RICH = 'Use **bold**, [links](https://…) and lines starting with “-” for bullets.'

export const RECORD_FIELDS: Record<RecordKey, Field[]> = {
  profile: [
    { key: 'name', label: 'Full name', type: 'text', placeholder: 'Ada Okafor', half: true },
    { key: 'role', label: 'Role', type: 'text', placeholder: 'Product designer', half: true },
    {
      key: 'tagline',
      label: 'Introduction',
      type: 'area',
      placeholder: 'One or two sentences on what you do and who for.',
      hint: 'The first thing people read. Shorter is stronger.',
    },
    { key: 'location', label: 'Location', type: 'text', placeholder: 'Lagos, Nigeria', half: true },
    { key: 'status', label: 'Availability', type: 'text', placeholder: 'Open to new roles', half: true },
    { key: 'photo', label: 'Photo', type: 'image' },
    { key: 'resume', label: 'Résumé', type: 'pdf' },
    { key: 'bio', label: 'About', type: 'area', placeholder: 'Your background, how you work, what you care about.', hint: RICH },
  ],
  contact: [
    { key: 'message', label: 'Invitation', type: 'area', placeholder: 'Have a project in mind? I’d like to hear about it.' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'ada@example.com', half: true },
    { key: 'phone', label: 'Phone', type: 'text', placeholder: '+1 555 0100', half: true },
    {
      key: 'formEndpoint',
      label: 'Contact form endpoint',
      type: 'url',
      placeholder: 'https://formspree.io/f/…',
      hint: 'Adds a working message form. Create a free endpoint with Formspree, Formcarry or your own server. Leave empty to show your email only.',
    },
  ],
}

export const LISTS: Record<ListKey, ListSchema> = {
  projects: {
    noun: 'project',
    empty: 'Three strong projects say more than ten small ones.',
    title: 'title',
    subtitle: 'year',
    fields: [
      { key: 'title', label: 'Title', type: 'text', placeholder: 'Ferry timetable app' },
      { key: 'summary', label: 'Summary', type: 'area', placeholder: 'The problem, what you did, and what changed.', hint: RICH },
      { key: 'image', label: 'Cover image', type: 'image' },
      { key: 'role', label: 'Your role', type: 'text', placeholder: 'Design and front end', half: true },
      { key: 'year', label: 'Year', type: 'text', placeholder: '2026', half: true },
      { key: 'tags', label: 'Tools and topics', type: 'tags', placeholder: 'React, Figma, Research' },
      { key: 'liveUrl', label: 'Live link', type: 'url', placeholder: 'https://…', half: true },
      { key: 'repoUrl', label: 'Source link', type: 'url', placeholder: 'https://github.com/…', half: true },
    ],
  },
  experience: {
    noun: 'position',
    empty: 'Start with your current or most recent role.',
    title: 'role',
    subtitle: 'company',
    fields: [
      { key: 'role', label: 'Role', type: 'text', placeholder: 'Senior engineer', half: true },
      { key: 'company', label: 'Company', type: 'text', placeholder: 'Harbour & Co', half: true },
      { key: 'start', label: 'Start', type: 'text', placeholder: '2023', half: true },
      { key: 'end', label: 'End', type: 'text', placeholder: 'Present', half: true },
      { key: 'location', label: 'Location', type: 'text', placeholder: 'Remote', half: true },
      { key: 'url', label: 'Company link', type: 'url', placeholder: 'https://…', half: true },
      { key: 'summary', label: 'What you did', type: 'area', placeholder: 'Responsibilities and results.', hint: RICH },
    ],
  },
  education: {
    noun: 'entry',
    empty: 'Degrees, courses and certificates.',
    title: 'degree',
    subtitle: 'school',
    fields: [
      { key: 'degree', label: 'Degree or course', type: 'text', placeholder: 'BSc Computer Science' },
      { key: 'school', label: 'School', type: 'text', placeholder: 'University of Technology' },
      { key: 'start', label: 'Start', type: 'text', placeholder: '2019', half: true },
      { key: 'end', label: 'End', type: 'text', placeholder: '2023', half: true },
      { key: 'details', label: 'Details', type: 'area', placeholder: 'Focus, thesis, honours.' },
    ],
  },
  skills: {
    noun: 'skill group',
    empty: 'Group related skills, such as “Design” or “Languages”.',
    title: 'name',
    fields: [
      { key: 'name', label: 'Skill or group', type: 'text', placeholder: 'Front end' },
      { key: 'items', label: 'Includes', type: 'tags', placeholder: 'TypeScript, React, CSS' },
      { key: 'description', label: 'Description', type: 'area', placeholder: 'How you use these, in a sentence.' },
    ],
  },
  achievements: {
    noun: 'achievement',
    empty: 'Awards, talks, publications, certifications.',
    title: 'title',
    subtitle: 'issuer',
    fields: [
      { key: 'title', label: 'Title', type: 'text', placeholder: 'Best student project' },
      { key: 'issuer', label: 'Given by', type: 'text', placeholder: 'Design Council', half: true },
      { key: 'year', label: 'Year', type: 'text', placeholder: '2025', half: true },
      { key: 'url', label: 'Link', type: 'url', placeholder: 'https://…' },
      { key: 'description', label: 'Description', type: 'area', placeholder: 'What it was for.' },
    ],
  },
  writing: {
    noun: 'article',
    empty: 'Link to posts and essays you have published anywhere.',
    title: 'title',
    subtitle: 'date',
    fields: [
      { key: 'title', label: 'Title', type: 'text', placeholder: 'Designing for bad signal' },
      { key: 'excerpt', label: 'Excerpt', type: 'area', placeholder: 'What the piece is about.' },
      { key: 'url', label: 'Link', type: 'url', placeholder: 'https://…', half: true },
      { key: 'date', label: 'Date', type: 'text', placeholder: 'March 2026', half: true },
      { key: 'image', label: 'Image', type: 'image' },
    ],
  },
  socials: {
    noun: 'link',
    empty: 'LinkedIn, GitHub, Dribbble or anywhere else people can find you.',
    title: 'label',
    subtitle: 'url',
    fields: [
      { key: 'url', label: 'Link', type: 'url', placeholder: 'https://linkedin.com/in/…' },
      { key: 'label', label: 'Label', type: 'text', placeholder: 'Filled in from the link', hint: 'Leave empty to name it after the site.' },
    ],
  },
}

export const LIST_KEYS = Object.keys(LISTS) as ListKey[]

/** Which part of the content each site section edits. */
export const SECTION_LIST: Partial<Record<SectionId, ListKey>> = {
  projects: 'projects',
  experience: 'experience',
  education: 'education',
  skills: 'skills',
  achievements: 'achievements',
  writing: 'writing',
}

export const blankValue = (type: FieldType) =>
  type === 'tags' ? [] : type === 'image' || type === 'pdf' ? null : ''

export function blankItem<K extends ListKey>(key: K): Content[K][number] {
  const entries = LISTS[key].fields.map((f) => [f.key, blankValue(f.type)])
  return { id: crypto.randomUUID(), ...Object.fromEntries(entries) } as Content[K][number]
}

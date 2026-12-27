import { normalizeContent } from './normalize'
import type { Content } from './model'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any

export const isJsonResume = (v: Any): boolean => Boolean(v && typeof v === 'object' && v.basics && !v.content)

const arr = (v: Any): Any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [])
const year = (v: Any) => (typeof v === 'string' ? v.slice(0, 4) : '')
const bullets = (summary: Any, highlights: Any) =>
  [summary, ...(Array.isArray(highlights) ? highlights.map((h) => `- ${h}`) : [])].filter(Boolean).join('\n')

/** Maps the open JSON Resume format (jsonresume.org) onto portfolio content. */
export function fromJsonResume(resume: Any): Content {
  const b = resume.basics ?? {}
  return normalizeContent({
    profile: {
      name: b.name,
      role: b.label,
      bio: b.summary,
      location: [b.location?.city, b.location?.region].filter(Boolean).join(', '),
    },
    contact: { email: b.email, phone: b.phone },
    socials: [...arr(b.profiles).map((p) => ({ label: p.network, url: p.url })), ...(b.url ? [{ label: '', url: b.url }] : [])],
    experience: arr(resume.work).map((w) => ({
      role: w.position, company: w.name ?? w.company, url: w.url, location: w.location,
      start: year(w.startDate), end: year(w.endDate) || 'Present', summary: bullets(w.summary, w.highlights),
    })),
    education: arr(resume.education).map((e) => ({
      degree: [e.studyType, e.area].filter(Boolean).join(', '), school: e.institution,
      start: year(e.startDate), end: year(e.endDate), details: Array.isArray(e.courses) ? e.courses.join(', ') : '',
    })),
    projects: arr(resume.projects).map((p) => ({
      title: p.name, summary: bullets(p.description, p.highlights), liveUrl: p.url,
      tags: p.keywords, year: year(p.endDate ?? p.startDate), role: Array.isArray(p.roles) ? p.roles.join(', ') : '',
    })),
    skills: arr(resume.skills).map((s) => ({ name: s.name, items: s.keywords, description: s.level })),
    achievements: [
      ...arr(resume.awards).map((a) => ({ title: a.title, issuer: a.awarder, year: year(a.date), description: a.summary })),
      ...arr(resume.certificates).map((c) => ({ title: c.name, issuer: c.issuer, year: year(c.date), url: c.url })),
    ],
    writing: arr(resume.publications).map((p) => ({ title: p.name, date: year(p.releaseDate), url: p.url, excerpt: p.summary })),
  })
}

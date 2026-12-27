/** Returns a normalised http(s) URL, or '' when the input is not one. Accepts "example.com". */
export function webUrl(input: string): string {
  const text = input.trim()
  if (!text) return ''
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(text) && !/^[^/]+:\d/.test(text) ? text : `https://${text}`
  if (/\s/.test(candidate)) return ''
  try {
    const url = new URL(candidate)
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : ''
  } catch {
    return ''
  }
}

export const isEmail = (text: string) => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(text.trim())

const SITES: Record<string, string> = {
  'github.com': 'GitHub',
  'gitlab.com': 'GitLab',
  'linkedin.com': 'LinkedIn',
  'x.com': 'X',
  'twitter.com': 'X',
  'instagram.com': 'Instagram',
  'dribbble.com': 'Dribbble',
  'behance.net': 'Behance',
  'youtube.com': 'YouTube',
  'medium.com': 'Medium',
  'bsky.app': 'Bluesky',
  'threads.net': 'Threads',
  'are.na': 'Are.na',
  'codepen.io': 'CodePen',
  'stackoverflow.com': 'Stack Overflow',
  'dev.to': 'DEV',
  'substack.com': 'Substack',
}

export function siteLabel(input: string): string {
  const url = webUrl(input)
  if (!url) return ''
  const host = new URL(url).hostname.replace(/^www\./, '')
  const known = Object.keys(SITES).find((site) => host === site || host.endsWith(`.${site}`))
  return known ? SITES[known] : host
}

import { webUrl } from '../core/url'
import { escape, raw, type Markup } from './html'

function inline(text: string): string {
  return escape(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label: string, target: string) => {
      const url = webUrl(target.replaceAll('&amp;', '&'))
      return url ? `<a href="${escape(url)}" target="_blank" rel="noopener">${label}</a>` : whole
    })
}

/** Paragraphs, "-" bullets, **bold** and [links](url). */
export function richText(text: string): Markup {
  const out: string[] = []
  let bullets: string[] = []
  const flush = () => {
    if (bullets.length) out.push(`<ul>${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`)
    bullets = []
  }
  for (const line of text.split('\n').map((l) => l.trim())) {
    const bullet = /^[-•*]\s+(.+)/.exec(line)
    if (bullet) {
      bullets.push(inline(bullet[1]))
      continue
    }
    flush()
    if (line) out.push(`<p>${inline(line)}</p>`)
  }
  flush()
  return raw(out.join(''))
}

/** The same text without its markers, for meta descriptions. */
export const plainText = (text: string) =>
  text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*[-•*]\s+/gm, '').replace(/\s+/g, ' ').trim()

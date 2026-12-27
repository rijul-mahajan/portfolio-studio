import { strToU8, zip, type Zippable } from 'fflate'
import type { Portfolio } from '../core/model'
import { renderDocument, runtime } from '../render/document'
import { embeddedFontCss, fontFace, fontFiles } from '../render/fonts'

const EXTENSIONS: Record<string, string> = {
  'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/svg+xml': 'svg',
  'image/gif': 'gif', 'image/avif': 'avif', 'application/pdf': 'pdf',
}

// Letters that Unicode does not split into a base letter and an accent.
const LETTERS: Record<string, string> = { ł: 'l', ø: 'o', đ: 'd', ß: 'ss', æ: 'ae', œ: 'oe', ı: 'i', þ: 'th', ð: 'd' }

export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[łøđßæœıþð]/g, (c) => LETTERS[c])
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z\d]+/g, '-')
    .replace(/^-|-$/g, '') || 'portfolio'

export function decodeDataUrl(data: string): { type: string; bytes: Uint8Array } {
  const comma = data.indexOf(',')
  const [type, ...flags] = data.slice(5, comma).split(';')
  const payload = data.slice(comma + 1)
  return {
    type,
    bytes: flags.includes('base64') ? Uint8Array.from(atob(payload), (c) => c.charCodeAt(0)) : strToU8(decodeURIComponent(payload)),
  }
}

const text = (p: Portfolio) => JSON.stringify([p.content, p.sections])
const fontsOf = (p: Portfolio) => [p.design.headingFont, p.design.bodyFont]

const readme = (p: Portfolio) => `# ${p.content.profile.name || p.name}

A static website. There is nothing to build or install.

- \`index.html\`: the page
- \`styles.css\`: design settings are the variables at the top
- \`script.js\`: menu, contact form and copy button
- \`assets/\`: pictures and documents
- \`fonts/\`: open-source fonts, SIL Open Font License 1.1

## Preview

Open \`index.html\` in a browser.

## Publish

- **Netlify**: drag this folder onto https://app.netlify.com/drop
- **GitHub Pages**: push these files to a repository, then choose Settings, Pages, Deploy from a branch
- **Anywhere else**: upload the files to any static host
`

/** Every file of the exported site, by path. */
export async function siteFiles(portfolio: Portfolio, loadFont: (url: string) => Promise<Uint8Array>): Promise<Zippable> {
  const files: Zippable = {}
  const paths = new Map<string, string>()
  const asset = (data: string) => {
    let path = paths.get(data)
    if (!path) {
      const { type, bytes } = decodeDataUrl(data)
      const isResume = type === 'application/pdf'
      path = isResume ? 'assets/resume.pdf' : `assets/image-${paths.size + 1}.${EXTENSIONS[type] ?? 'img'}`
      paths.set(data, path)
      files[path] = [bytes, { level: 0 }]
    }
    return path
  }

  const fonts = fontFiles(fontsOf(portfolio), text(portfolio))
  let css = ''
  const page = renderDocument(portfolio, {
    asset,
    fontCss: fonts.map((f) => fontFace(f, `fonts/${f.file}`)).join('\n'),
    styles: (value) => {
      css = value
      return '<link rel="stylesheet" href="styles.css">'
    },
    script: '<script src="script.js" defer></script>',
  })
  await Promise.all(fonts.map(async (f) => (files[`fonts/${f.file}`] = [await loadFont(f.url), { level: 0 }])))
  files['index.html'] = strToU8(page)
  files['styles.css'] = strToU8(css)
  files['script.js'] = strToU8(runtime)
  files['README.md'] = strToU8(readme(portfolio))
  return files
}

export async function exportZip(portfolio: Portfolio): Promise<Blob> {
  const files = await siteFiles(portfolio, async (url) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Could not load a font (${response.status})`)
    return new Uint8Array(await response.arrayBuffer())
  })
  return new Promise((resolve, reject) =>
    zip(files, (error, data) => (error ? reject(error) : resolve(new Blob([data as BlobPart], { type: 'application/zip' })))),
  )
}

/** The whole site as one self-contained file. */
export async function exportHtml(portfolio: Portfolio): Promise<Blob> {
  const page = renderDocument(portfolio, { fontCss: await embeddedFontCss(fontsOf(portfolio), text(portfolio)) })
  return new Blob([page], { type: 'text/html' })
}

export const exportJson = (portfolio: Portfolio) => new Blob([JSON.stringify(portfolio, null, 2)], { type: 'application/json' })

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

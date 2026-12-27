import { FONTS } from '../core/presets'
import { FONT_IDS, type FontId } from '../core/model'

const FILES = import.meta.glob<string>('/node_modules/@fontsource-variable/*/files/*-{latin,latin-ext}-wght-normal.woff2', {
  query: '?url',
  import: 'default',
  eager: true,
})

const RANGES = {
  latin:
    'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212',
  'latin-ext': 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0',
}
type Subset = keyof typeof RANGES

export interface FontFile {
  id: FontId
  subset: Subset
  file: string
  url: string
}

const fontFile = (id: FontId, subset: Subset): FontFile => {
  const file = `${id}-${subset}-wght-normal.woff2`
  return { id, subset, file, url: FILES[`/node_modules/@fontsource-variable/${id}/files/${file}`] }
}

/** The font files a site needs. Extended Latin is included only when its text uses it. */
export function fontFiles(ids: FontId[], text: string): FontFile[] {
  const extended = /[\u0100-\u024F\u1E00-\u1EFF]/.test(text)
  return [...new Set(ids)].flatMap((id) => [fontFile(id, 'latin'), ...(extended ? [fontFile(id, 'latin-ext')] : [])])
}

export const fontFace = ({ id, subset }: FontFile, src: string) => `@font-face {
  font-family: '${FONTS[id].name}';
  font-style: normal;
  font-weight: 200 900;
  font-display: swap;
  src: url('${src}') format('woff2');
  unicode-range: ${RANGES[subset]};
}`

const cache = new Map<string, Promise<string>>()

/** Loads a font as a data URL, for documents that cannot reach the app's own files. */
export function fontData(file: FontFile): Promise<string> {
  let data = cache.get(file.file)
  if (!data) {
    data = fetch(file.url)
      .then((r) => {
        if (!r.ok) throw new Error(`Could not load ${FONTS[file.id].name} (${r.status})`)
        return r.arrayBuffer()
      })
      .then((buffer) => {
        const bytes = new Uint8Array(buffer)
        let binary = ''
        for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
        return `data:font/woff2;base64,${btoa(binary)}`
      })
    cache.set(file.file, data)
    data.catch(() => cache.delete(file.file))
  }
  return data
}

export const embeddedFontCss = async (ids: FontId[], text: string) =>
  (await Promise.all(fontFiles(ids, text).map(async (f) => fontFace(f, await fontData(f))))).join('\n')

/** Makes every font available to the studio itself, for the font picker. Browsers fetch each on first use. */
export const allFontFaces = () => FONT_IDS.map((id) => fontFace(fontFile(id, 'latin'), fontFile(id, 'latin').url)).join('\n')

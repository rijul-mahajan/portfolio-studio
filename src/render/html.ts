/** Markup that is already safe. Only `html` and `raw` create it. */
export class Markup {
  readonly value: string
  constructor(value: string) {
    this.value = value
  }
  toString() {
    return this.value
  }
}

export const raw = (value: string) => new Markup(value)

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c])

type Value = Markup | string | number | false | null | undefined | Value[]

function print(value: Value): string {
  if (Array.isArray(value)) return value.map(print).join('')
  if (value instanceof Markup) return value.value
  if (value === false || value == null) return ''
  return escape(String(value))
}

/** Template tag that escapes every interpolated value unless it is itself markup. */
export const html = (strings: TemplateStringsArray, ...values: Value[]) =>
  new Markup(strings.reduce((out, chunk, i) => out + print(values[i - 1]) + chunk))

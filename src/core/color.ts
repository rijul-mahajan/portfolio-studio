type Rgb = [number, number, number]

const parse = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const format = (rgb: Rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`

/** Blends `a` towards `b`; `amount` 0 is all `a`, 1 is all `b`. */
export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [parse(a), parse(b)]
  return format(x.map((c, i) => c + (y[i] - c) * amount) as Rgb)
}

function luminance(hex: string): number {
  const [r, g, b] = parse(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Moves `color` towards `ink` until it reads as text on every one of `backgrounds` (WCAG AA, 4.5:1). */
export function readable(color: string, ink: string, backgrounds: string[]): string {
  for (let amount = 0; amount < 1; amount += 0.05) {
    const candidate = mix(color, ink, amount)
    if (backgrounds.every((bg) => contrast(candidate, bg) >= 4.5)) return candidate
  }
  return ink
}

/** Near-black or white, whichever reads better on `bg`. Mid-tones that defeat both get pure black. */
export function textOn(bg: string): string {
  const best = contrast('#ffffff', bg) >= contrast('#111111', bg) ? '#ffffff' : '#111111'
  return contrast(best, bg) >= 4.5 ? best : '#000000'
}

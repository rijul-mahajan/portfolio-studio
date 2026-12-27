import { contrast, mix, readable, textOn } from '../core/color'
import type { Design } from '../core/model'
import { FONTS } from '../core/presets'

type Pair = [bg: string, ink: string]
export const TONE_COLORS: Record<Design['tone'], { name: string; light: Pair; dark: Pair }> = {
  white: { name: 'White', light: ['#ffffff', '#141414'], dark: ['#0f0f0f', '#f2f2f2'] },
  stone: { name: 'Stone', light: ['#f7f5f2', '#1d1a17'], dark: ['#171513', '#efebe6'] },
  slate: { name: 'Slate', light: ['#f5f7fa', '#151b26'], dark: ['#10141c', '#e8ecf3'] },
  moss: { name: 'Moss', light: ['#eef2ec', '#18211b'], dark: ['#111713', '#e6ede7'] },
  blush: { name: 'Blush', light: ['#faf2f2', '#291a1e'], dark: ['#1a1315', '#f3e8ea'] },
}

export function palette(design: Design, mode: 'light' | 'dark') {
  const [bg, ink] = TONE_COLORS[design.tone][mode]
  const accent = design.accent
  // An accent that would vanish into the page (black on dark, white on light) is lifted until it shows.
  const field = contrast(accent, bg) < 1.6 ? mix(accent, ink, 0.75) : accent
  const surface =
    mode === 'light' ? mix(bg, design.tone === 'white' ? ink : '#ffffff', design.tone === 'white' ? 0.04 : 0.75) : mix(bg, ink, 0.06)
  const tint = mix(bg, field, mode === 'light' ? 0.12 : 0.2)
  return {
    bg,
    ink,
    surface,
    muted: readable(mix(ink, bg, 0.4), ink, [bg, surface]),
    line: mix(bg, ink, 0.14),
    accent: field,
    'accent-ink': readable(accent, ink, [bg, surface, tint]),
    'on-accent': textOn(field),
    tint,
  }
}

const vars = (values: Record<string, string | number>) =>
  Object.entries(values)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n')

/** The design settings as CSS custom properties. */
export function themeCss(design: Design): string {
  const { mode } = design
  const font = (id: Design['bodyFont']) => `'${FONTS[id].name}', ${FONTS[id].stack}`
  const shared = {
    'font-heading': font(design.headingFont),
    'font-body': font(design.bodyFont),
    scale: design.scale,
    spacing: design.spacing,
    radius: `${design.radius}px`,
  }
  const first = mode === 'dark' ? 'dark' : 'light'
  const root = `:root {\n  color-scheme: ${mode === 'auto' ? 'light dark' : mode};\n${vars({ ...palette(design, first), ...shared })}\n}`
  return mode === 'auto'
    ? `${root}\n\n@media (prefers-color-scheme: dark) {\n:root {\n${vars(palette(design, 'dark'))}\n}\n}`
    : root
}

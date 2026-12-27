import type { ReactNode } from 'react'
import { toast } from '../../components/Toasts'
import { EXPERIENCE_LAYOUTS, FONT_IDS, MODES, PROJECT_LAYOUTS, SKILL_LAYOUTS, TONES, type Design, type FontId, type Portfolio, type TemplateId } from '../../core/model'
import { ACCENTS, FONTS, TEMPLATES, TEMPLATE_DESIGN } from '../../core/presets'
import { TONE_COLORS } from '../../render/theme'
import type { Edit } from './useEditor'

const LABELS: Record<string, string> = {
  light: 'Light', dark: 'Dark', auto: 'Match device',
  grid: 'Grid', list: 'List', showcase: 'Showcase',
  rows: 'Rows', timeline: 'Timeline', columns: 'Columns', tags: 'Tags',
}

function Segmented<T extends string>({ legend, options, value, onChange }: { legend: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="segmented wide">
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o}>
          <input type="radio" name={legend} checked={value === o} onChange={() => onChange(o)} />
          <span>{LABELS[o]}</span>
        </label>
      ))}
    </fieldset>
  )
}

function Slider({ label, min, max, step, value, format, onChange }: { label: string; min: number; max: number; step: number; value: number; format: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <label className="slider">
      <span>{label}</span>
      <output>{format(value)}</output>
      <input type="range" {...{ min, max, step, value }} aria-valuetext={format(value)} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

const FontSelect = ({ label, value, onChange }: { label: string; value: FontId; onChange: (v: FontId) => void }) => (
  <label className="field">
    <span className="label">{label}</span>
    <select value={value} style={{ fontFamily: `'${FONTS[value].name}'` }} onChange={(e) => onChange(e.target.value as FontId)}>
      {FONT_IDS.map((id) => <option key={id} value={id} style={{ fontFamily: `'${FONTS[id].name}'` }}>{FONTS[id].name}</option>)}
    </select>
  </label>
)

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="group"><h2>{title}</h2>{children}</section>
)

/** A small diagram of each template's first screen. */
const SKETCH: Record<TemplateId, ReactNode> = {
  index: <><path d="M6 10h84M6 44h84" stroke="currentColor" /><path d="M32 16h40v10H32zM32 30h26v3H32zM32 50h30v5H32z" /><path d="M6 16h16v18H6z" opacity=".35" /></>,
  folio: <><path d="M6 26h40v10H6zM6 40h28v3H6z" /><path d="M56 10h34v44H56z" opacity=".35" /></>,
  aside: <><path d="M6 12h28v8H6zM6 24h20v3H6zM6 42h12v2H6zM6 47h12v2H6z" /><path d="M46 12h44v12H46zM46 28h44v12H46zM46 44h44v12H46z" opacity=".35" /></>,
  tiles: <><rect x="6" y="8" width="54" height="34" rx="5" /><g opacity=".35"><rect x="63" y="8" width="27" height="22" rx="5" /><rect x="63" y="33" width="27" height="9" rx="4" /><rect x="6" y="45" width="84" height="9" rx="4" /></g></>,
  poster: <><path d="M0 0h96v44H0z" opacity=".35" /><path d="M5 6h82v14H5zM5 23h56v14H5z" /></>,
  note: <><circle cx="35" cy="14" r="5" /><path d="M30 23h26v5H30zM30 32h38v2H30zM30 37h34v2H30zM30 42h36v2H30zM30 47h20v2H30z" /></>,
}

export function DesignPanel({ portfolio, edit, undo }: { portfolio: Portfolio; edit: Edit; undo: () => void }) {
  const { design } = portfolio
  const set = <K extends keyof Design>(key: K, value: Design[K]) => edit(`design.${key}`, (p) => ({ ...p, design: { ...p.design, [key]: value } }))
  const apply = (id: TemplateId, message: string) => {
    edit('', (p) => ({ ...p, design: { ...TEMPLATE_DESIGN[id] } }))
    toast(message, { action: { label: 'Undo', run: undo } })
  }
  const original = TEMPLATE_DESIGN[design.template]
  const changed = (Object.keys(original) as (keyof Design)[]).some((key) => design[key] !== original[key])

  return (
    <div className="panel-body">
      <Group title="Template">
        <div className="sketches" role="radiogroup" aria-label="Template">
          {TEMPLATES.map((t) => (
            <label key={t.id} title={t.description}>
              <input type="radio" name="template" className="sr-only" checked={design.template === t.id} onChange={() => apply(t.id, `Switched to ${t.name}`)} />
              <svg viewBox="0 0 96 60" fill="currentColor" aria-hidden="true">{SKETCH[t.id]}</svg>
              <span>{t.name}</span>
            </label>
          ))}
        </div>
        {changed && <button type="button" className="btn small" onClick={() => apply(design.template, 'Restored the template’s own style')}>Restore template style</button>}
      </Group>

      <Group title="Colour">
        <Segmented legend="Appearance" options={MODES} value={design.mode} onChange={(v) => set('mode', v)} />
        <fieldset className="swatches">
          <legend>Accent</legend>
          {ACCENTS.map((c) => (
            <button key={c} type="button" aria-label={`Accent ${c}`} aria-pressed={design.accent === c} style={{ background: c }} onClick={() => set('accent', c)} />
          ))}
          <label className="custom" title="Choose any colour">
            <input type="color" value={design.accent} aria-label="Custom accent" onChange={(e) => set('accent', e.target.value)} />
          </label>
        </fieldset>
        <p className="hint">Text in this colour is adjusted until it is easy to read.</p>
        <fieldset className="tones">
          <legend>Background</legend>
          {TONES.map((tone) => {
            const [bg, ink] = TONE_COLORS[tone][design.mode === 'dark' ? 'dark' : 'light']
            return (
              <label key={tone}>
                <input type="radio" name="tone" className="sr-only" checked={design.tone === tone} onChange={() => set('tone', tone)} />
                <span style={{ background: bg, color: ink }}>Aa</span>
                {TONE_COLORS[tone].name}
              </label>
            )
          })}
        </fieldset>
      </Group>

      <Group title="Type">
        <FontSelect label="Headings" value={design.headingFont} onChange={(v) => set('headingFont', v)} />
        <FontSelect label="Text" value={design.bodyFont} onChange={(v) => set('bodyFont', v)} />
        <Slider label="Heading size" min={0.8} max={1.3} step={0.05} value={design.scale} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set('scale', v)} />
      </Group>

      <Group title="Layout">
        <Segmented legend="Projects" options={PROJECT_LAYOUTS} value={design.projects} onChange={(v) => set('projects', v)} />
        <Segmented legend="Experience" options={EXPERIENCE_LAYOUTS} value={design.experience} onChange={(v) => set('experience', v)} />
        <Segmented legend="Skills" options={SKILL_LAYOUTS} value={design.skills} onChange={(v) => set('skills', v)} />
        <Slider label="Spacing" min={0.6} max={1.4} step={0.05} value={design.spacing} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set('spacing', v)} />
        <Slider label="Corners" min={0} max={32} step={1} value={design.radius} format={(v) => (v ? `${v} px` : 'Square')} onChange={(v) => set('radius', v)} />
      </Group>

      <Group title="Motion">
        <label className="switch">
          <input type="checkbox" role="switch" checked={design.motion} onChange={(e) => set('motion', e.target.checked)} />
          <span>Entrance and scroll animation</span>
        </label>
        <p className="hint">Visitors who ask their device for less motion never see it.</p>
      </Group>
    </div>
  )
}

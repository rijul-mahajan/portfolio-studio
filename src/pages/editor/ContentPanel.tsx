import { useEffect, useRef, useState } from 'react'
import { FieldSet } from '../../components/Fields'
import { Icon } from '../../components/Icon'
import { SortableList } from '../../components/SortableList'
import { toast } from '../../components/Toasts'
import type { Panel } from '../../core/checks'
import { sectionHasContent, SECTION_TITLES, uid, type Content, type Portfolio, type SectionId } from '../../core/model'
import { blankItem, LISTS, RECORD_FIELDS, SECTION_LIST, type ListKey, type RecordKey } from '../../core/schema'
import type { Edit } from './useEditor'

interface Props {
  portfolio: Portfolio
  edit: Edit
  undo: () => void
  panel: Panel | null
  setPanel: (panel: Panel | null) => void
}

type Item = Content[ListKey][number]
const read = (item: Item, key?: string) => (key ? String((item as unknown as Record<string, unknown>)[key] ?? '') : '')

function ListEditor({ listKey, portfolio, edit, undo }: { listKey: ListKey } & Pick<Props, 'portfolio' | 'edit' | 'undo'>) {
  const { noun, empty, title, subtitle, fields } = LISTS[listKey]
  const items = portfolio.content[listKey] as Item[]
  const [open, setOpen] = useState(items.length === 1 ? items[0].id : '')
  const root = useRef<HTMLDivElement>(null)
  const update = (key: string, next: Item[]) => edit(key, (p) => ({ ...p, content: { ...p.content, [listKey]: next } }))

  const add = () => {
    const item = blankItem(listKey)
    update('', [...items, item])
    setOpen(item.id)
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.item.is-open :is(input, textarea)')?.focus())
  }

  return (
    <div ref={root}>
      {items.length === 0 && <p className="panel-empty">{empty}</p>}
      <SortableList items={items} label={(i) => read(i, title) || `untitled ${noun}`} onChange={(next) => update('', next)}>
        {(item, handle) => {
          const isOpen = open === item.id
          const name = read(item, title) || read(item, subtitle) || `Untitled ${noun}`
          return (
            <div className={`item ${isOpen ? 'is-open' : ''}`}>
              <div className="item-head">
                {handle}
                <button type="button" className="item-title" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? '' : item.id)}>
                  <span>{name}</span>
                  {read(item, title) && <small>{read(item, subtitle)}</small>}
                  <Icon name="down" />
                </button>
              </div>
              {isOpen && (
                <div className="item-body">
                  <FieldSet fields={fields} value={item} onChange={(key, next) => update(`${item.id}.${key}`, items.map((i) => (i.id === item.id ? next : i)))} />
                  <div className="row end">
                    <button type="button" className="btn small" onClick={() => {
                      const copy = { ...item, id: uid() }
                      update('', items.flatMap((i) => (i.id === item.id ? [i, copy] : [i])))
                      setOpen(copy.id)
                    }}><Icon name="copy" />Duplicate</button>
                    <button type="button" className="btn small" onClick={() => {
                      update('', items.filter((i) => i.id !== item.id))
                      toast(`Removed “${name}”`, { action: { label: 'Undo', run: undo } })
                    }}><Icon name="trash" />Remove</button>
                  </div>
                </div>
              )}
            </div>
          )
        }}
      </SortableList>
      <button type="button" className="btn add" onClick={add}><Icon name="plus" />Add {noun}</button>
    </div>
  )
}

function RecordEditor({ recordKey, only, portfolio, edit }: { recordKey: RecordKey; only?: (key: string) => boolean } & Pick<Props, 'portfolio' | 'edit'>) {
  return (
    <FieldSet
      fields={RECORD_FIELDS[recordKey].filter((f) => !only || only(f.key))}
      value={portfolio.content[recordKey]}
      onChange={(key, next) => edit(`${recordKey}.${key}`, (p) => ({ ...p, content: { ...p.content, [recordKey]: next } }))}
    />
  )
}

function summary({ content }: Portfolio, id: SectionId): string {
  const key = SECTION_LIST[id]
  if (key) return content[key].length ? String(content[key].length) : 'Empty'
  return sectionHasContent(content, id) ? '' : 'Empty'
}

export function ContentPanel({ portfolio, edit, undo, panel, setPanel }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const { sections } = portfolio
  useEffect(() => {
    if (panel) heading.current?.focus({ preventScroll: true })
  }, [panel])

  if (panel) {
    const section = sections.find((s) => s.id === panel)
    const listKey = section && SECTION_LIST[section.id]
    return (
      <div className="panel-body slide" key={panel}>
        <button type="button" className="panel-back" onClick={() => setPanel(null)}><Icon name="back" />All sections</button>
        <h2 ref={heading} tabIndex={-1}>{section ? SECTION_TITLES[section.id] : 'Introduction'}</h2>
        {section && (
          <div className="field">
            <label htmlFor="section-title">Heading on your site</label>
            <input id="section-title" type="text" value={section.title} placeholder={SECTION_TITLES[section.id]}
              onChange={(e) => edit(`title.${section.id}`, (p) => ({ ...p, sections: p.sections.map((s) => (s.id === section.id ? { ...s, title: e.target.value } : s)) }))}
              onBlur={() => !section.title.trim() && edit('', (p) => ({ ...p, sections: p.sections.map((s) => (s.id === section.id ? { ...s, title: SECTION_TITLES[s.id] } : s)) }))} />
          </div>
        )}
        {panel === 'profile' && <RecordEditor recordKey="profile" only={(k) => k !== 'bio'} {...{ portfolio, edit }} />}
        {panel === 'about' && <RecordEditor recordKey="profile" only={(k) => k === 'bio'} {...{ portfolio, edit }} />}
        {listKey && <ListEditor key={listKey} listKey={listKey} {...{ portfolio, edit, undo }} />}
        {panel === 'contact' && (
          <>
            <RecordEditor recordKey="contact" {...{ portfolio, edit }} />
            <h3>Links</h3>
            <ListEditor listKey="socials" {...{ portfolio, edit, undo }} />
          </>
        )}
      </div>
    )
  }

  return (
    <div className="panel-body">
      <button type="button" className="section-row fixed" onClick={() => setPanel('profile')}>
        <span>Introduction</span>
        <small>{portfolio.content.profile.name || 'Add your name'}</small>
        <Icon name="next" />
      </button>
      <SortableList items={sections} label={(s) => s.title} onChange={(next) => edit('', (p) => ({ ...p, sections: next }))}>
        {(s, handle) => (
          <div className={`section-row ${s.visible ? '' : 'is-hidden'}`}>
            {handle}
            <button type="button" className="section-open" onClick={() => setPanel(s.id)}>
              <span>{s.title}</span>
              <small>{s.visible ? summary(portfolio, s.id) : 'Hidden'}</small>
              <Icon name="next" />
            </button>
            <button type="button" className="icon-btn" aria-pressed={!s.visible} aria-label={`Hide ${s.title}`} title={s.visible ? 'Hide' : 'Show'}
              onClick={() => edit('', (p) => ({ ...p, sections: p.sections.map((o) => (o.id === s.id ? { ...o, visible: !o.visible } : o)) }))}>
              <Icon name={s.visible ? 'eye' : 'hidden'} />
            </button>
          </div>
        )}
      </SortableList>
      <p className="hint">Drag to reorder. Empty sections are left out of your site. You can also click a section in the preview to edit it.</p>
    </div>
  )
}

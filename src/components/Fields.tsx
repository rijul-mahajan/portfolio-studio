import { useId, useRef, useState, type ReactNode } from 'react'
import { readImage, readPdf } from '../core/images'
import type { FileAsset, Image } from '../core/model'
import type { Field } from '../core/schema'
import { isEmail, webUrl } from '../core/url'
import { Icon } from './Icon'
import { toastError } from './Toasts'

function Row({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {(error || hint) && <p id={`${id}-note`} className={error ? 'error' : 'hint'}>{error || hint}</p>}
    </div>
  )
}

function TextInput({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const id = useId()
  const [touched, setTouched] = useState(false)
  const invalid = touched && value.trim() !== ''
  const error =
    invalid && field.type === 'url' && !webUrl(value) ? 'This is not a complete web address.'
    : invalid && field.type === 'email' && !isEmail(value) ? 'This is not a complete email address.'
    : ''
  const common = {
    id,
    value,
    placeholder: field.placeholder,
    'aria-invalid': Boolean(error),
    'aria-describedby': error || field.hint ? `${id}-note` : undefined,
  }
  return (
    <Row id={id} label={field.label} hint={field.hint} error={error}>
      {field.type === 'area' ? (
        <textarea {...common} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...common} type="text" inputMode={field.type === 'url' ? 'url' : field.type === 'email' ? 'email' : undefined} spellCheck={field.type === 'text'} onBlur={() => setTouched(true)} onChange={(e) => onChange(e.target.value)} />
      )}
    </Row>
  )
}

function TagInput({ field, value, onChange }: { field: Field; value: string[]; onChange: (v: string[]) => void }) {
  const id = useId()
  const [draft, setDraft] = useState('')
  const add = (text: string) => {
    const next = text.split(',').map((t) => t.trim()).filter((t) => t && !value.includes(t))
    if (next.length) onChange([...value, ...new Set(next)])
    setDraft('')
  }
  return (
    <Row id={id} label={field.label} hint={field.hint ?? 'Press Enter or comma to add.'}>
      <div className="tag-input" onClick={(e) => e.target === e.currentTarget && e.currentTarget.querySelector('input')?.focus()}>
        {value.map((tag) => (
          <span key={tag}>
            {tag}
            <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((t) => t !== tag))}><Icon name="close" /></button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={value.length ? '' : field.placeholder}
          onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setDraft(e.target.value))}
          onBlur={() => add(draft)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(draft)
            }
            if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1))
          }}
        />
      </div>
    </Row>
  )
}

function Upload<T>({ id, accept, prompt, read, onChange }: { id: string; accept: string; prompt: string; read: (file: File) => Promise<T>; onChange: (v: T) => void }) {
  const [state, setState] = useState<'idle' | 'over' | 'busy'>('idle')
  const input = useRef<HTMLInputElement>(null)
  const take = async (file?: File) => {
    if (!file) return setState('idle')
    setState('busy')
    try {
      onChange(await read(file))
    } catch (error) {
      toastError(error)
    }
    setState('idle')
    if (input.current) input.current.value = ''
  }
  return (
    <label
      className={`upload is-${state}`}
      onDragOver={(e) => (e.preventDefault(), setState('over'))}
      onDragLeave={() => setState('idle')}
      onDrop={(e) => (e.preventDefault(), void take(e.dataTransfer.files[0]))}
    >
      <input ref={input} id={id} type="file" accept={accept} className="sr-only" onChange={(e) => void take(e.target.files?.[0])} />
      <Icon name="upload" />
      {state === 'busy' ? 'Preparing…' : prompt}
    </label>
  )
}

function ImageInput({ field, value, onChange }: { field: Field; value: Image | null; onChange: (v: Image | null) => void }) {
  const id = useId()
  return (
    <Row id={value ? `${id}-alt` : id} label={field.label}>
      {value ? (
        <div className="image-input">
          <img src={value.src} alt="" />
          <div>
            <input id={`${id}-alt`} type="text" value={value.alt} aria-label={`Description of ${field.label.toLowerCase()}`} placeholder="Describe it for screen readers" onChange={(e) => onChange({ ...value, alt: e.target.value })} />
            <button type="button" className="btn small" onClick={() => onChange(null)}>Remove</button>
          </div>
        </div>
      ) : (
        <Upload id={id} accept="image/*" prompt="Choose an image or drop one here" read={readImage} onChange={onChange} />
      )}
    </Row>
  )
}

function PdfInput({ field, value, onChange }: { field: Field; value: FileAsset | null; onChange: (v: FileAsset | null) => void }) {
  const id = useId()
  return (
    <Row id={id} label={field.label} hint={value ? undefined : 'Adds a download button to your introduction.'}>
      {value ? (
        <div className="file-input">
          <span>{value.name}</span>
          <button type="button" id={id} className="btn small" aria-label={`Remove ${value.name}`} onClick={() => onChange(null)}>Remove</button>
        </div>
      ) : (
        <Upload id={id} accept="application/pdf,.pdf" prompt="Choose a PDF or drop one here" read={readPdf} onChange={onChange} />
      )}
    </Row>
  )
}

/** Renders any record described by the schema. */
export function FieldSet<T extends object>({ fields, value, onChange }: { fields: Field[]; value: T; onChange: (key: string, value: T) => void }) {
  return (
    <div className="fields">
      {fields.map((field) => {
        const props = { field, value: value[field.key as keyof T] as never, onChange: (v: unknown) => onChange(field.key, { ...value, [field.key]: v }) }
        const Input = { tags: TagInput, image: ImageInput, pdf: PdfInput, text: TextInput, area: TextInput, url: TextInput, email: TextInput }[field.type]
        return <div key={field.key} className={field.half ? 'half' : ''}><Input {...props} /></div>
      })}
    </div>
  )
}

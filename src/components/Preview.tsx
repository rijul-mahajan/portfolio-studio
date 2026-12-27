import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Portfolio } from '../core/model'
import { renderDocument, renderParts, runtime } from '../render/document'
import { embeddedFontCss } from '../render/fonts'
import liveScript from '../render/live.js?raw'
import { useSize } from './useSize'

const SHELL = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style id="site-fonts"></style><style id="site-css"></style></head><body><div id="site" hidden></div>
<script>${runtime}</script><script>${liveScript}</script></body></html>`

export interface Reveal {
  id: string
}

interface PreviewProps {
  portfolio: Portfolio
  /** Narrowest width the site is laid out at. Scaled down when there is less room, wider when there is more. */
  width: number
  title: string
  reveal?: Reveal | null
  onSelect?: (id: string) => void
}

const textOf = (p: Portfolio) => JSON.stringify([p.content, p.sections], (key, value) => (key === 'src' || key === 'data' ? undefined : value))

/** A running copy of the site. It is sandboxed, and updated in place as the portfolio changes. */
export function Preview({ portfolio, width, title, reveal, onSelect }: PreviewProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const [ref, size] = useSize()
  const scale = Math.min(1, size.width / width || 1)
  const send = useCallback((message: object) => frame.current?.contentWindow?.postMessage(message, '*'), [])

  useEffect(() => {
    const listen = ({ source, data }: MessageEvent) => {
      if (!frame.current || source !== frame.current.contentWindow) return
      if (data?.type === 'ready') setReady(true)
      if (data?.type === 'select') onSelect?.(String(data.id))
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [onSelect])

  const { headingFont, bodyFont } = portfolio.design
  const extended = /[\u0100-\u024F\u1E00-\u1EFF]/.test(useMemo(() => textOf(portfolio), [portfolio]))
  useEffect(() => {
    if (!ready) return
    let current = true
    embeddedFontCss([headingFont, bodyFont], extended ? 'ł' : '')
      .then((css) => current && send({ type: 'fonts', css }))
      .catch(() => {}) // The page still works in a fallback font.
    return () => {
      current = false
    }
  }, [ready, headingFont, bodyFont, extended, send])

  useEffect(() => {
    if (!ready) return
    const { css, body } = renderParts(portfolio)
    send({ type: 'render', css, body, lang: portfolio.seo.lang, template: portfolio.design.template })
  }, [ready, portfolio, send])

  useEffect(() => {
    if (ready && reveal) send({ type: 'reveal', id: reveal.id })
  }, [ready, reveal, send])

  return (
    <div className="preview" ref={ref} aria-busy={!ready}>
      <iframe
        ref={frame}
        title={title}
        sandbox="allow-scripts allow-popups"
        srcDoc={SHELL}
        className={ready ? 'is-ready' : ''}
        style={{ width: Math.max(width, size.width), height: size.height / scale, transform: `scale(${scale})` }}
      />
    </div>
  )
}

const THUMB_WIDTH = 1280

/** A still picture of a site: no scripts, and nothing inside it can be focused. Loads when scrolled near. */
export const Thumbnail = memo(function Thumbnail({ portfolio }: { portfolio: Portfolio }) {
  const [page, setPage] = useState('')
  const [near, setNear] = useState(false)
  const [sizeRef, size] = useSize()
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '300px' })
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!near) return
    let current = true
    const still = { ...portfolio, design: { ...portfolio.design, motion: false } }
    embeddedFontCss([still.design.headingFont, still.design.bodyFont], textOf(still))
      .catch(() => '')
      .then((fontCss) => current && setPage(renderDocument(still, { fontCss, script: '' })))
    return () => {
      current = false
    }
  }, [near, portfolio])

  const scale = size.width / THUMB_WIDTH
  const style: CSSProperties = { width: THUMB_WIDTH, height: scale ? size.height / scale : 0, transform: `scale(${scale})` }
  return (
    <div className="thumbnail" ref={box} aria-hidden="true">
      <div ref={sizeRef}>
        {page && <iframe title="" sandbox="" tabIndex={-1} inert srcDoc={page} style={style} onLoad={(e) => e.currentTarget.classList.add('is-ready')} />}
      </div>
    </div>
  )
})

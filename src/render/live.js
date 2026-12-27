// Runs inside the preview frame. Receives new parts from the studio and patches only what changed,
// so typing never reloads the page, moves the scroll position or makes pictures flicker.
(() => {
  const root = document.documentElement
  const styles = document.getElementById('site-css')
  const fonts = document.getElementById('site-fonts')
  const site = document.getElementById('site')
  let template

  const patch = (from, to) => {
    if (from.isEqualNode(to)) return
    if (from.tagName !== to.tagName || from.childElementCount !== to.childElementCount || !to.childElementCount) {
      return from.replaceWith(to)
    }
    for (const { name } of Array.from(from.attributes)) if (!to.hasAttribute(name)) from.removeAttribute(name)
    for (const { name, value } of to.attributes) if (from.getAttribute(name) !== value) from.setAttribute(name, value)
    const text = (node) => [...node.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join('|')
    if (text(from) !== text(to)) return from.replaceChildren(...to.childNodes)
    const next = [...to.children]
    ;[...from.children].forEach((child, i) => patch(child, next[i]))
  }

  const apply = ({ css, body, lang }) => {
    root.lang = lang
    if (styles.textContent !== css) styles.textContent = css
    const next = document.createElement('div')
    next.id = 'site'
    next.innerHTML = body
    patch(document.getElementById('site'), next)
    dispatchEvent(new Event('scroll'))
  }

  // scrollIntoView would also scroll the studio around this frame.
  const scrollToId = (id) => {
    const target = document.getElementById(id)
    if (!target) return
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
    scrollTo({ top: id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY - offset, behavior: 'smooth' })
  }

  addEventListener('message', ({ data, source }) => {
    if (source !== parent) return
    if (data.type === 'fonts') fonts.textContent = data.css
    if (data.type === 'render') {
      const switching = template && template !== data.template
      if (template && !switching) root.classList.add('is-editing')
      template = data.template
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (switching && document.startViewTransition && !calm) {
        root.classList.add('is-editing')
        document.startViewTransition(() => apply(data))
      } else apply(data)
    }
    if (data.type === 'reveal') {
      scrollToId(data.id)
    }
  })

  // Links to sections scroll here; a click anywhere in a section opens it in the editor.
  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href^="#"]')
    if (anchor) {
      event.preventDefault()
      return scrollToId(anchor.hash.slice(1))
    }
    if (event.target.closest('a, button, input, textarea, label')) return
    const section = event.target.closest('.section')
    const intro = event.target.closest('.hero, .side')
    if (section || intro) parent.postMessage({ type: 'select', id: section ? section.id : 'profile' }, '*')
  })

  site.hidden = false
  parent.postMessage({ type: 'ready' }, '*')
})()

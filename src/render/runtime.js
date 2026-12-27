// Behaviour for the generated site. Everything is delegated from the document, and the page works without it.
(() => {
  const $ = (selector) => document.querySelector(selector)

  const setMenu = (open) => {
    const button = $('.menu-button')
    if (!button) return
    button.setAttribute('aria-expanded', String(open))
    button.textContent = open ? 'Close' : 'Menu'
    document.documentElement.classList.toggle('menu-open', open)
  }

  document.addEventListener('click', async (event) => {
    const menu = event.target.closest('.menu-button')
    if (menu) return setMenu(menu.getAttribute('aria-expanded') !== 'true')
    if (event.target.closest('.site-nav a')) setMenu(false)

    const copy = event.target.closest('.copy')
    if (copy) {
      try {
        await navigator.clipboard.writeText(copy.dataset.copy)
        copy.textContent = 'Copied'
      } catch {
        copy.textContent = 'Press Ctrl+C'
        getSelection().selectAllChildren(copy.previousElementSibling)
      }
      setTimeout(() => (copy.textContent = 'Copy'), 2000)
    }
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.documentElement.classList.contains('menu-open')) {
      setMenu(false)
      $('.menu-button')?.focus()
    }
  })

  // Send the contact form in place. If scripts fail, the browser posts it normally.
  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('.contact-form')
    if (!form) return
    event.preventDefault()
    const button = form.querySelector('button')
    const status = form.querySelector('.form-status')
    button.disabled = true
    status.textContent = 'Sending…'
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error(String(response.status))
      form.reset()
      status.textContent = 'Thank you. Your message was sent.'
    } catch {
      status.textContent = 'Your message was not sent. Please try again, or use email instead.'
    }
    button.disabled = false
  })

  // Mark the section being read in the navigation.
  let queued = false
  const mark = () => {
    queued = false
    const line = innerHeight * 0.35
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
    const all = [...document.querySelectorAll('.section')]
    const current = atEnd && scrollY > 0 ? all.at(-1) : all.filter((s) => s.getBoundingClientRect().top <= line).at(-1)
    for (const a of document.querySelectorAll('.site-nav a')) {
      if (current && a.hash === `#${current.id}`) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    }
    document.documentElement.classList.toggle('scrolled', scrollY > 8)
  }
  addEventListener('scroll', () => queued || ((queued = true), requestAnimationFrame(mark)), { passive: true })
  mark()
})()

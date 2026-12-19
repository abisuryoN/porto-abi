// Preserve the exact section, item, slide, and scroll position across pages.
const pendingKey = 'portfolio-navigation-pending'
const slideKey = 'portfolio-slide'
let navigating = false
let initialized = false
let cached = false

// Decide before the prerendered hero can paint. The old 'seen' value was
// written even on case pages and cannot tell us whether a visitor closed it.
const introKey = 'portfolio-intro'
function shouldOpenIntro() {
  if (!isHome(location.pathname) || returnOrigin()) return false
  if (new URLSearchParams(location.search).get('intro') === '1') return true
  if (location.hash || validOrigin(history.state?.portfolioSource) || getOrigin()) return false
  try { return sessionStorage.getItem(introKey) !== 'closed' } catch {
    return !history.state?.introClosed
  }
}
function completeIntro() {
  try { sessionStorage.setItem(introKey, 'closed') } catch {
    // Private browsing can disallow storage. Remember this history entry only.
    try { replaceState({ introClosed: true }) } catch { /* History unavailable. */ }
  }
}
if (shouldOpenIntro()) {
  document.documentElement.dataset.intro = 'pending'
  // Module scripts run before load. Only release the static HTML if the
  // application never started, regardless of how long the download takes.
  window.addEventListener('load', () => {
    if (document.documentElement.dataset.intro === 'pending') delete document.documentElement.dataset.intro
  }, { once: true })
}

function readPending() {
  try { return JSON.parse(sessionStorage.getItem(pendingKey) || 'null') } catch { return null }
}
function slugFrom(path) {
  return path.match(/\/(?:en\/)?projects\/([a-z0-9-]+)\/?$/)?.[1] || null
}
function isHome(path) { return /^\/(?:en\/)?$/.test(path) }
function replaceState(patch) { history.replaceState({ ...history.state, ...patch }, '') }
function validOrigin(value) {
  return value && ['experience', 'projects'].includes(value.sourceSection)
    && value.sourceElementId === (value.sourceSection === 'experience' ? 'experience-' : 'project-slide-') + value.projectId
    && /^[a-z0-9-]+$/.test(value.projectId)
    && /^\/(?:en\/)?$/.test(value.sourceRoute)
}
function getOrigin() {
  const state = history.state?.portfolioOrigin
  if (validOrigin(state)) return state
  const pending = readPending()
  if (pending?.target === location.pathname && validOrigin(pending.origin)
      && Date.now() - pending.at < 15000) return pending.origin
  return null
}
// A saved scrollY alone points to the wrong section when the prerendered
// letter is replaced by its shorter mobile version during hydration.
function returnOrigin() {
  if (!isHome(location.pathname)) return null
  const pending = readPending()
  if (pending?.kind === 'return' && pending.target === location.pathname
      && Date.now() - pending.at < 15000 && validOrigin(pending.origin)) return pending.origin
  const source = history.state?.portfolioSource
  return performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && validOrigin(source)
    ? source : null
}

const root = document.documentElement
let returning = returnOrigin()
let observer
let restoreEvents
let transitionDone
if (returning) history.scrollRestoration = 'manual'

function sourceLink(source, origin) {
  if (origin.sourceSection === 'experience') return source.querySelector('.work-links a')
  return source.querySelector(origin.imageLink ? '.proj-shot a' : '.proj-demo')
}

function restoreHome() {
  if (!returning) return
  const source = document.getElementById(returning.sourceElementId)
  if (!source) return // Vite dev mounts the home page after DOMContentLoaded.
  root.dataset.restoring = returning.sourceSection
  if (returning.sourceSection === 'projects') {
    const index = Number(source.dataset.carouselIndex)
    root.style.setProperty('--return-slide', index)
    try { sessionStorage.setItem(slideKey, String(index)) } catch { /* React also reads the history entry. */ }
  }
  const link = sourceLink(source, returning)
  const top = link && Number.isFinite(returning.linkTop)
    ? scrollY + link.getBoundingClientRect().top - (returning.linkTop < innerHeight ? returning.linkTop : innerHeight / 2)
    : returning.scrollY
  if (Number.isFinite(top)) scrollTo({ top, behavior: 'instant' })
  else source.scrollIntoView({ behavior: 'instant', block: 'center' })
}

function finishReturn() {
  if (!returning) return
  returning = null
  observer?.disconnect()
  restoreEvents?.abort()
  delete root.dataset.restoring
  root.style.removeProperty('--return-slide')
  history.scrollRestoration = 'auto'
}

function homeReady() {
  if (!returning) return
  restoreHome()
  const source = document.getElementById(returning.sourceElementId)
  if (!source) return finishReturn()
  const revealed = source.closest('.reveal')
  if (revealed) {
    revealed.dataset.revealLoaded = 'true'
    revealed.dataset.restored = 'true'
  }
  // Re-anchor before paint if fonts, the phone letter or a details panel
  // change the height above the clicked link. Never fight a new gesture.
  observer = new ResizeObserver(restoreHome)
  for (const section of document.querySelectorAll('#home, #about, #experience, #projects')) {
    observer.observe(section)
  }
  restoreEvents = new AbortController()
  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'pagehide']) {
    window.addEventListener(event, finishReturn, { signal: restoreEvents.signal, passive: true })
  }
  document.fonts.ready.then(() => requestAnimationFrame(() => {
    restoreHome()
    requestAnimationFrame(async () => {
      await transitionDone
      if (!returning) return
      restoreHome()
      if (returning.keyboard) sourceLink(source, returning)?.focus({ preventScroll: true })
      finishReturn()
    })
  }))
}
window.portfolioNavigation = { getOrigin, completeIntro, homeReady, get returning() { return returning } }

// Only share titles across a home ↔ case navigation. Position the incoming
// document before assigning a transition name, including on browser Back.
function shareTitle(event, origin) {
  const transition = event.viewTransition
  if (!transition) return
  transition.ready.catch(() => {})
  if (!validOrigin(origin) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition.skipTransition()
    return
  }
  const title = isHome(location.pathname)
    ? document.getElementById(origin.sourceElementId)?.querySelector('h3')
    : document.querySelector('.case-hero h1')
  if (!title) return transition.skipTransition()
  title.style.viewTransitionName = 'portfolio-title'
  const clearTitle = () => { title.style.viewTransitionName = '' }
  transitionDone = transition.finished.then(clearTitle, clearTitle)
}
window.addEventListener('pageswap', event => {
  const target = event.activation?.entry?.url
  const home = isHome(location.pathname)
  const crossing = target && home !== isHome(new URL(target).pathname)
  shareTitle(event, crossing ? (home ? history.state?.portfolioSource : getOrigin()) : null)
})
window.addEventListener('pagehide', event => { cached = event.persisted })
window.addEventListener('pagereveal', event => {
  if (isHome(location.pathname)) {
    restoreHome()
    shareTitle(event, cached ? history.state?.portfolioSource : returning)
  } else {
    const from = window.navigation?.activation?.from?.url
    shareTitle(event, from && !isHome(new URL(from).pathname) ? null : getOrigin())
  }
})

function publishPending(value) {
  try { sessionStorage.setItem(pendingKey, JSON.stringify({ ...value, at: Date.now() })) } catch { /* Storage disabled. */ }
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]')
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
      || event.shiftKey || event.altKey || link.target === '_blank') return
  const url = new URL(link.href)
  if (url.origin !== location.origin) return
  const slug = slugFrom(url.pathname)
  const slide = link.closest('.proj-slide')
  const experience = link.closest('.milestone')
  const caseNavigation = link.closest('.case-navigation')
  const isCaseBack = link.classList.contains('case-back') && isHome(url.pathname)
  if (!((slug && (slide || experience || caseNavigation)) || isCaseBack)) return
  if (navigating) { event.preventDefault(); return }
  navigating = true
  setTimeout(() => { navigating = false }, 2000)

  if (slug && (slide || experience)) {
    const source = slide || experience
    const origin = {
      sourceSection: slide ? 'projects' : 'experience',
      sourceElementId: source.id,
      projectId: slug,
      imageLink: Boolean(link.closest('.proj-shot')),
      linkTop: link.getBoundingClientRect().top,
      keyboard: event.detail === 0,
      expanded: [...document.querySelectorAll('.work-links button[aria-expanded=true]')].map(button => button.getAttribute('aria-controls')),
      scrollY,
      carouselIndex: slide ? Number(slide.dataset.carouselIndex) : null,
      sourceRoute: location.pathname,
    }
    history.scrollRestoration = 'manual'
    replaceState({ portfolioSource: origin })
    publishPending({ kind: 'enter', target: url.pathname, origin })
    return
  }
  if (slug && caseNavigation) {
    replaceState({ portfolioOutbound: { target: slug, scrollY } })
    publishPending({ kind: 'case', target: url.pathname, origin: getOrigin() })
    return
  }
  const origin = getOrigin()
  if (origin) {
    publishPending({ kind: 'return', target: url.pathname, origin: { ...origin, sourceRoute: url.pathname } })
    // Keep the anchor in markup for no-JS navigation. Without a fragment,
    // native anchor scrolling cannot override the saved exact offset.
    link.href = url.origin + url.pathname
  } else {
    try { sessionStorage.removeItem(pendingKey) } catch { /* Storage disabled. */ }
  }
})

function restorePage() {
  initialized = true
  navigating = false
  const pending = readPending()
  const fresh = pending?.target === location.pathname && Date.now() - pending.at < 15000
  const backForward = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
  if (slugFrom(location.pathname)) {
    if (fresh && (pending.kind === 'enter' || pending.kind === 'case')
        && validOrigin(pending.origin)) {
      replaceState({ portfolioOrigin: pending.origin })
      window.dispatchEvent(new Event('portfolio-origin-ready'))
    }
    if (backForward && Number.isFinite(history.state?.portfolioOutbound?.scrollY)) {
      history.scrollRestoration = 'manual'
      scrollTo({ top: history.state.portfolioOutbound.scrollY, behavior: 'instant' })
    }
  } else if (returning) {
    replaceState({ portfolioSource: returning })
    restoreHome()
  }
  if (fresh) sessionStorage.removeItem(pendingKey)
}

document.addEventListener('DOMContentLoaded', restorePage, { once: true })
window.addEventListener('pageshow', event => {
  if (event.persisted && isHome(location.pathname)) {
    // The back/forward cache preserves the live DOM and React state.
    history.scrollRestoration = 'auto'
  }
  if (event.persisted || !initialized) restorePage()
})

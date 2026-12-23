import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ArrowUpRight, Plus, X } from 'lucide-react'
import useMediaQuery from '../hooks/useMediaQuery'
import { useLanguage } from '../context/LanguageContext'
import { certifications, issueDate } from '../data/certifications'

// Only the selected card participates. The dialog takes its transition names
// on entry, and the same card takes them back on exit.
function transition(card, update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  card.dataset.sharing = ''
  const animation = document.startViewTransition(() => flushSync(update))
  // Both snapshots are captured at ready. Clean up even if the user skips it.
  const clear = () => { delete card.dataset.sharing }
  animation.ready.then(clear, clear)
}

function CredentialLink({ href, children }) {
  const { t } = useLanguage()
  return <a className="btn btn-accent" href={href} target="_blank" rel="noopener noreferrer">
    {children}<span className="sr-only"> ({t.certifications.newTab})</span>
    <ArrowUpRight size={17} aria-hidden="true"/>
  </a>
}

function CertificateDialog({ cert, card, onClose }) {
  const { en, t: { certifications: labels } } = useLanguage()
  const ref = useRef(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    const root = document.documentElement
    const { overflow, scrollbarGutter } = root.style
    // Overlay scrollbars and touch devices do not need a reserved gutter.
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable'
    root.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      root.style.overflow = overflow
      root.style.scrollbarGutter = scrollbarGutter
      card.focus({ preventScroll: true })
    }
  }, [card])

  function trapFocus(event) {
    if (event.key !== 'Tab') return
    const controls = ref.current.querySelectorAll('button, a[href]')
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next.focus()
    }
  }

  return <dialog ref={ref} className="cert-dialog" aria-labelledby="cert-title"
    onCancel={event => { event.preventDefault(); onClose() }}
    onKeyDown={trapFocus}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <button type="button" className="cert-close" aria-label={labels.close} onClick={onClose}>
      <X aria-hidden="true" size={22}/>
    </button>
    <div className="cert-panel">
      {cert.preview && <div className="cert-preview">
        {/* Keep the cached thumbnail visible while the full preview decodes. */}
        <div className="cert-document">
          <img src={cert.thumbnail} width={cert.thumbnailSize?.[0] ?? 640} height={cert.thumbnailSize?.[1] ?? 453} alt=""/>
          <img src={cert.preview} width={cert.imageSize?.[0] ?? 1600} height={cert.imageSize?.[1] ?? 1132} loading="lazy" decoding="async"
            alt={labels.preview + ' · ' + cert.title}/>
        </div>
      </div>}
      <div className="cert-info">
        <h3 id="cert-title" lang="en">{cert.title}</h3>
        <dl>
          <div><dt>{labels.issuer}</dt><dd>{cert.issuer}</dd></div>
          {cert.supportedBy && <div><dt>{labels.supportedBy}</dt><dd>{cert.supportedBy}</dd></div>}
          <div><dt>{labels.date}</dt><dd><time dateTime={cert.issued}>{issueDate(cert.issued, en)}</time></dd></div>
          {cert.number && <div><dt>{labels.number}</dt><dd>{cert.number}</dd></div>}
          {cert.ndeCode && <div><dt>{labels.ndeCode}</dt><dd>{cert.ndeCode}</dd></div>}
        </dl>
        {cert.electronicallySigned && <p>{labels.signed}</p>}
        {!cert.pdf && !cert.preview && <p>{labels.unavailable}</p>}
        {(cert.pdf || cert.originalImage || cert.verificationUrl) && <div className="cert-actions">
          {cert.pdf && <CredentialLink href={cert.pdf}>{labels.pdf}</CredentialLink>}
          {cert.originalImage && <CredentialLink href={cert.originalImage}>{labels.image}</CredentialLink>}
          {cert.verificationUrl && <CredentialLink href={cert.verificationUrl}>{labels.verify}</CredentialLink>}
        </div>}
      </div>
    </div>
  </dialog>
}

const count = certifications.length
const indexOf = position => ((position % count) + count) % count
const distance = (index, position) => indexOf(index - position + count / 2) - count / 2

function CertificateCards({ selection, open }) {
  const { en, t } = useLanguage()
  const mobile = useMediaQuery('(max-width: 650px)')
  const [active, setActive] = useState(0)
  const track = useRef(null)
  const position = useRef(0)
  const destination = useRef(0)
  const frame = useRef(0)
  const gesture = useRef(null)
  const dragged = useRef(false)

  useLayoutEffect(() => () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    gesture.current = null
  }, [])

  function paint(value) {
    position.current = value
    // Wrap the farthest card outside the viewport. Each certificate keeps
    // the same DOM node for focus restoration and the shared transition.
    Array.from(track.current.children).forEach((slide, index) => {
      const offset = distance(index, value)
      slide.style.setProperty('--slide-x', offset * 100 + '%')
      slide.style.setProperty('--slide-scale', 1 - Math.min(Math.abs(offset), 1) * .09)
    })
  }

  function snap(target, returnFocus = false) {
    cancelAnimationFrame(frame.current)
    destination.current = target
    const from = position.current
    const finish = () => {
      frame.current = 0
      const index = indexOf(target)
      paint(index)
      destination.current = index
      setActive(index)
      if (returnFocus) track.current.children[index].firstElementChild.focus({ preventScroll: true })
    }
    if (from === target || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    let started
    function animate(now) {
      started ??= now
      const elapsed = Math.min((now - started) / 330, 1)
      if (elapsed === 1) {
        finish()
        return
      }
      paint(from + (target - from) * (1 - (1 - elapsed) ** 3))
      frame.current = requestAnimationFrame(animate)
    }
    frame.current = requestAnimationFrame(animate)
  }

  function pointerDown(event) {
    if (!mobile || selection || !event.isPrimary || event.button !== 0) return
    dragged.current = false
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, started: event.timeStamp }
  }

  function pointerMove(event) {
    const drag = gesture.current
    if (drag?.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    if (!dragged.current) {
      const dy = event.clientY - drag.y
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return
      cancelAnimationFrame(frame.current)
      frame.current = 0
      drag.start = position.current
      dragged.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    const step = event.currentTarget.firstElementChild.offsetWidth
    paint(drag.start - dx / step)
  }

  function pointerEnd(event) {
    const drag = gesture.current
    if (drag?.id !== event.pointerId) return
    gesture.current = null
    if (!dragged.current) return
    let target = Math.round(position.current)
    const dx = drag.x - event.clientX
    if (event.type === 'pointerup' && Math.abs(dx) > 24 && event.timeStamp - drag.started < 320) {
      const direction = Math.sign(dx)
      target = direction > 0 ? Math.max(target, Math.floor(drag.start) + 1)
        : Math.min(target, Math.ceil(drag.start) - 1)
    }
    snap(target)
  }

  function onKeyDown(event) {
    if (!mobile || selection || gesture.current) return
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!dir) return
    event.preventDefault()
    snap(destination.current + dir, event.target.classList.contains('cert-card'))
  }

  function selectCard(event, cert, index) {
    if (mobile) {
      if (dragged.current && event.detail) return
      if (frame.current || gesture.current) return
      if (index !== active) {
        snap(position.current + distance(index, position.current))
        return
      }
    }
    open(cert, event.currentTarget)
  }

  return <div onKeyDown={onKeyDown}>
    <ul className="cert-grid" ref={track}
      onPointerDown={pointerDown} onPointerMove={pointerMove}
      onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
      onLostPointerCapture={event => {
        if (event.target === event.currentTarget) pointerEnd(event)
      }}>
      {certifications.map((cert, index) => <li className="reveal" key={cert.id}>
        <button type="button" className="cert-card" aria-haspopup="dialog"
          tabIndex={mobile && index !== active ? -1 : undefined}
          aria-expanded={selection?.cert.id === cert.id}
          onClick={event => selectCard(event, cert, index)}>
          {cert.thumbnail && <span className="cert-media">
            <img src={cert.thumbnail} width={cert.thumbnailSize?.[0] ?? 640} height={cert.thumbnailSize?.[1] ?? 453}
              draggable="false" loading="lazy" decoding="async" fetchPriority="low" alt=""/>
          </span>}
          <span className="cert-copy">
            <strong lang="en">{cert.title}</strong>
            <span>{cert.issuer}</span>
            {cert.supportedBy && <span>{t.certifications.supportedBy} {cert.supportedBy}</span>}
            <time dateTime={cert.issued}>{issueDate(cert.issued, en)}</time>
            <Plus size={22} aria-hidden="true"/>
          </span>
        </button>
      </li>)}
    </ul>
    <div className="cert-dots" role="group" aria-label={t.nav.certifications}>
      {certifications.map((cert, index) => <button type="button" key={cert.id} aria-label={cert.title}
        aria-current={active === index ? 'true' : undefined}
        onClick={() => snap(destination.current + distance(index, destination.current))}/>)}
    </div>
  </div>
}

export default function Certifications() {
  const { t } = useLanguage()
  const [selection, setSelection] = useState(null)

  function open(cert, card) {
    transition(card, () => setSelection({ cert, card }))
  }

  return <section id="certifications" className="cert-section" aria-labelledby="cert-heading">
    <div className="shell">
      <h2 className="h2 reveal" id="cert-heading">{t.certifications.title}</h2>
      <CertificateCards selection={selection} open={open}/>
    </div>
    {selection && <CertificateDialog {...selection}
      onClose={() => transition(selection.card, () => setSelection(null))}/>}
  </section>
}

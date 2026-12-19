import { useLayoutEffect, useRef } from 'react'
import { Hand, Rotate3D, X } from 'lucide-react'
import gsap from 'gsap'
import { translations } from '../../data/translations'
import { mountStage } from './stage'
import './intro.css'

function revealHome(reduced) {
  delete document.documentElement.dataset.intro
  if (reduced) return
  // Release the original hero-rise animations. Individual translate leaves
  // the transforms used by ScrollTrigger and the floating navbar intact.
  const enter = (selector, delay, y, stagger = 0) => {
    document.querySelectorAll(selector).forEach((node, i) => {
      node.animate([{ opacity: 0, translate: '0 ' + y + 'px' }, {}], {
        delay: delay + stagger * i, duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards',
      })
    })
  }
  enter('.navbar', 0, -16)
  enter('.dock', 0, 16)
  enter('.hero-role, .hero-sentence', 70, 10, 60)
  enter('.hero-mark', 150, 18, 45)
  enter('.hero-caption, .hero-floor', 160, 12)
}

export default function Intro({ en, onDone }) {
  const dialog = useRef(null)
  const stage = useRef(null)
  const grip = useRef(null)
  const animation = useRef(null)
  const hero = translations[en ? 'en' : 'id'].hero
  const lines = en ? ['WELCOME TO', 'MY PORTFOLIO'] : ['SELAMAT DATANG', 'DI PORTOFOLIO']
  const flip = en ? 'Flip card' : 'Balik kartu'

  useLayoutEffect(() => {
    const modal = dialog.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    // Open in the browser's top layer before measuring the scene. A closed
    // dialog has zero width and height, including on mobile Safari.
    modal.showModal()
    document.documentElement.dataset.intro = 'playing'
    modal.querySelector('.intro-close').focus({ preventScroll: true })

    function setupStage() {
      if (animation.current) return
      stage.current?.dispose()
      stage.current = mountStage(modal.querySelector('.intro-scene'), grip.current, hero, motion.matches)
    }
    setupStage()
    function onPageHide(event) {
      if (event.persisted && !animation.current) return
      modal.close()
      delete document.documentElement.dataset.intro
      onDone()
    }
    window.addEventListener('pagehide', onPageHide)
    motion.addEventListener('change', setupStage)
    return () => {
      animation.current?.kill()
      stage.current?.dispose()
      window.removeEventListener('pagehide', onPageHide)
      motion.removeEventListener('change', setupStage)
    }
  }, [hero, onDone])

  function close(event) {
    event.preventDefault()
    if (animation.current) return
    window.portfolioNavigation.completeIntro()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const modal = dialog.current
    const rig = stage.current
    const lines = modal.querySelectorAll('.intro-word')
    const pull = { distance: 0 }
    modal.querySelectorAll('button').forEach(button => { button.disabled = true })
    modal.classList.add('is-closing')
    const tl = gsap.timeline({
      onComplete() {
        modal.close()
        onDone()
      },
    })
    animation.current = tl
    tl.to(modal.querySelectorAll('.intro-close, .intro-tools'), { opacity: 0, duration: 0.13 }, 0)
    if (!reduced) {
      tl.to(pull, {
        distance: 1, ease: 'power2.inOut', duration: 0.64,
        onUpdate: () => rig.pull(pull.distance),
      }, 0)
    }
    tl.call(() => rig.dispose())
      .set(modal.querySelector('.intro-welcome'), { visibility: 'visible' })
      .fromTo(lines, { yPercent: reduced ? 0 : 110, opacity: 0 }, {
        yPercent: 0, opacity: 1, stagger: reduced ? 0 : 0.09, duration: reduced ? 0.1 : 0.57, ease: 'power3.out',
      })
      .to(lines, {
        yPercent: reduced ? 0 : -110, opacity: 0, stagger: reduced ? 0 : 0.06, duration: reduced ? 0.1 : 0.4, ease: 'power2.in',
      }, reduced ? '+=0.35' : '+=0.52')
      .call(() => revealHome(reduced))
      .to(modal, { opacity: 0, duration: reduced ? 0.1 : 0.36, ease: 'power1.out' })
  }

  return <dialog className="intro" ref={dialog} onCancel={close}
    aria-label={(en ? 'Developer ID card' : 'Kartu identitas') + ' — ' + hero.title}>
    <button type="button" className="intro-close" onClick={close}
      aria-label={en ? 'Close intro' : 'Tutup intro'}>
      <X size={25} strokeWidth={1.8} aria-hidden="true"/>
    </button>
    <div className="intro-scene" aria-hidden="true"/>
    <button type="button" className="intro-grip" ref={grip}
      aria-label={hero.title + ', ' + hero.role + '. ' + flip}
      aria-description={hero.caption + ' abisuryo.web.id. ' + hero.stack.join(', ')}
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"/>
    <div className="intro-tools">
      <span><Hand size={18} aria-hidden="true"/>{en ? 'Drag and swing the card' : 'Tarik dan ayunkan kartu'}</span>
      <button type="button" onClick={() => stage.current.flip()}>
        <Rotate3D size={19} aria-hidden="true"/>{flip}
      </button>
    </div>
    <p className="intro-welcome" aria-live="polite">
      {[...lines, 'ABI SURYO NEGORO'].map(line => <span className="intro-mask" key={line}>
        <span className="intro-word">{line}</span>
      </span>)}
    </p>
  </dialog>
}

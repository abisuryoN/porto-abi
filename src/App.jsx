import { useEffect, useState } from 'react'
import useReveal from './hooks/useReveal'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { projects, pathFor } from './data/projectsData'
import { translations } from './data/translations'
import { LanguageContext } from './context/LanguageContext'
import { pageTags } from './data/metadata'

export default function App(props) {
  useReveal()
  const { slug, Page, initialAnchor } = props
  const [en, setEn] = useState(props.en)
  const lang = en ? 'en' : 'id'
  const items = projects(en)
  const index = items.findIndex(p => p.slug === slug)
  const project = items[index]

  useEffect(() => {
    // Apply a fresh fragment after hydration. Measuring hero parallax can
    // interrupt the browser's initial smooth scroll even on a static page.
    if (!initialAnchor) return
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled && location.hash.slice(1) === initialAnchor) {
        document.getElementById(initialAnchor)?.scrollIntoView({ behavior: 'instant' })
      }
    })
    return () => { cancelled = true }
  }, [initialAnchor])

  useEffect(() => {
    const onBack = () => setEn(location.pathname.startsWith('/en/'))
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  useEffect(() => {
    // Prerendered URLs and in-page language changes use the same head markup.
    if (document.documentElement.lang === lang && document.querySelector('link[rel="canonical"]')) return
    document.documentElement.lang = lang
    const head = document.createElement('template')
    head.innerHTML = pageTags(en, project).join('')
    document.head.querySelectorAll('title, [data-page-meta]').forEach(node => node.remove())
    document.head.append(head.content)
  }, [en, lang, project])

  function toggleLanguage() {
    history.pushState(history.state, '', pathFor(!en, slug) + location.search + location.hash)
    setEn(!en)
  }

  return <LanguageContext.Provider value={{ en, lang, t: translations[lang], toggleLanguage }}>
    <div className="page">
      <a className="skip" href="#main">{en ? 'Skip to content' : 'Langsung ke konten'}</a>
      <Navbar slug={slug}/>
      <main id="main" tabIndex={-1}>
        <Page en={en} items={items} project={project} next={items[(index+1) % items.length]} prev={items[(index-1+items.length) % items.length]}/>
      </main>
      <Footer hideStamp={Boolean(slug)}/>
    </div>
  </LanguageContext.Provider>
}

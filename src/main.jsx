import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { resolvePage } from '#pages'
import Intro from './components/intro/Intro'
import { projects } from './data/projectsData'
import './index.css'
import './case.css'

async function start() {
  const path = location.pathname.split('/').filter(Boolean)
  const en = path[0] === 'en'
  const project = projects(en).find(p => p.slug === path.at(-1))
  if (!project && document.documentElement.dataset.intro === 'pending') {
    // The dialog and Canvas fallback are available independently of Three.js.
    document.documentElement.dataset.intro = 'mounting'
    const host = document.body.appendChild(document.createElement('div'))
    const overlay = createRoot(host)
    overlay.render(<Intro en={en} onDone={() => {
      overlay.unmount()
      host.remove()
    }}/>)
  }
  const page = resolvePage(project)
  const Page = page instanceof Promise ? await page : page
  const root = document.getElementById('root')
  const prerendered = root.hasChildNodes()
  const navigation = performance.getEntriesByType('navigation')[0]
  const initialAnchor = navigation?.type === 'navigate' && !window.portfolioNavigation?.returning ? location.hash.slice(1) : ''
  const app = <App en={en} slug={project?.slug} Page={Page} initialAnchor={initialAnchor}/>
  if (prerendered) {
    hydrateRoot(root, app)
  } else {
    flushSync(() => createRoot(root).render(app))
  }
}

start()

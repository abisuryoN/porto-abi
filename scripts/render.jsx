import { renderToString } from 'react-dom/server'
import App from '../src/App'
import Home from '../src/Home'
import CaseStudy from '../src/components/CaseStudy'

export function render(en, slug) {
  return renderToString(<App en={en} slug={slug} Page={slug ? CaseStudy : Home}/>)
}

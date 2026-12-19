// Vite serves an empty root in development. Both routes must be available
// synchronously for the first render and the incoming transition snapshot.
import Home from './Home'
import CaseStudy from './components/CaseStudy'

export function resolvePage(project) {
  return project ? CaseStudy : Home
}
